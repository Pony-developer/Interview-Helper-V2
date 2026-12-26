/**
 * Runs a Python practice on Pyodide (CPython compiled to WebAssembly) and collects what it prints. The same code
 * runs in the learner's browser (python-worker.ts) and in Node, where scripts/verify-python-practice.ts and
 * tests/unit/python-practice.test.ts check every reference solution.
 *
 * The program is the `__main__` module of a file called main.py, so tracebacks, dataclasses and
 * `if __name__ == "__main__":` work as usual. Packages that Pyodide ships (pydantic, fastapi, httpx, pytest,
 * numpy, pandas…) are loaded when the code imports them. What differs from a program on your computer:
 *   - there are no threads, processes, sockets or keyboard input;
 *   - `asyncio.run(...)` outside a function is awaited by the runner, because not every browser lets
 *     WebAssembly wait for the event loop;
 *   - FastAPI runs plain `def` endpoints directly instead of in a thread pool;
 *   - string hashes are fixed, so a set prints in the same order for everyone.
 */
import type { PyodideInterface } from "pyodide";

export type PythonRunResult =
  | { status: "ok"; output: string; error: string | null }
  | { status: "syntax-error"; message: string }
  | { status: "unavailable"; reason: "timeout" | "load" | "too-large" };

export const MAX_PYTHON_CODE = 50_000;

/** The version that browsers download. A unit test keeps it equal to the npm package. */
export const PYODIDE_VERSION = "314.0.8";

/** Pass to loadPyodide: fixed string hashes make the order of a printed set the same in every run. */
export const PYTHON_ENV = { PYTHONHASHSEED: "0" };

const RUNNER = String.raw`
import ast, asyncio, builtins, importlib.util, io, json, linecache, sys, traceback, types, warnings

FILE = "main.py"
MAX_OUTPUT = 20_000


class Output(io.TextIOBase):
    def __init__(self):
        self.parts, self.size = [], 0

    def writable(self):
        return True

    def write(self, text):
        if self.size <= MAX_OUTPUT:
            self.size += len(text)
            self.parts.append(text if self.size <= MAX_OUTPUT else "\n… output truncated\n")
        return len(text)


async def asyncio_run(coro, *, debug=None, loop_factory=None):
    """asyncio.run on the loop that is already running: waits for the coroutine, then cancels what is left."""
    if not asyncio.iscoroutine(coro):
        raise TypeError("An asyncio.Future, a coroutine or an awaitable is required")
    before = asyncio.all_tasks()
    task = asyncio.ensure_future(coro)
    try:
        return await task
    finally:
        rest = asyncio.all_tasks() - before - {task}
        for other in rest:
            other.cancel()
        await asyncio.gather(*rest, return_exceptions=True)


class AwaitAsyncioRun(ast.NodeTransformer):
    """Turns asyncio.run(x) outside functions into an await of asyncio_run(x)."""

    def skip(self, node):
        return node

    visit_FunctionDef = visit_AsyncFunctionDef = visit_ClassDef = visit_Lambda = skip

    def visit_Call(self, node):
        self.generic_visit(node)
        f = node.func
        if isinstance(f, ast.Attribute) and f.attr == "run" and isinstance(f.value, ast.Name) and f.value.id == "asyncio":
            node.func = ast.copy_location(ast.Name("__asyncio_run__", ast.Load()), f)
            return ast.copy_location(ast.Await(node), node)
        return node


def no_input(prompt="", /):
    raise RuntimeError("input() isn't available in the practices: put the value into the code")


def run_def_endpoints_directly():
    import anyio.to_thread

    async def run_sync(func, *args, **options):
        return func(*args)

    anyio.to_thread.run_sync = run_sync


def describe(error):
    tb = error.__traceback__
    while tb and tb.tb_frame.f_code.co_filename != FILE:
        tb = tb.tb_next
    return "".join(traceback.format_exception(type(error), error, tb)).rstrip()


async def run(source):
    try:
        tree = compile(source, FILE, "exec", ast.PyCF_ONLY_AST)
        compile(source, FILE, "exec")
    except (SyntaxError, ValueError) as error:
        return json.dumps({"status": "syntax-error", "message": "".join(traceback.format_exception_only(error)).rstrip()})

    tree = ast.fix_missing_locations(AwaitAsyncioRun().visit(tree))
    code = compile(tree, FILE, "exec", ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    linecache.cache[FILE] = (len(source), None, source.splitlines(keepends=True), FILE)

    main = types.ModuleType("__main__")
    main.__dict__.update(__builtins__=builtins, __file__=FILE, __asyncio_run__=asyncio_run)
    sys.modules["__main__"] = main
    builtins.input = no_input
    if ("fastapi" in source or "starlette" in source) and importlib.util.find_spec("anyio"):
        run_def_endpoints_directly()
    # scikit-learn asks threadpoolctl about threads, and that library uses a deprecated part of Pyodide.
    warnings.filterwarnings("ignore", category=RuntimeWarning, module="threadpoolctl")

    output, error = Output(), None
    streams = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = output
    try:
        result = eval(code, main.__dict__)
        if result is not None:
            await result
    except SystemExit as e:
        if e.code not in (None, 0):
            error = f"SystemExit: {e.code}"
    except BaseException as e:
        error = describe(e)
    finally:
        sys.stdout, sys.stderr = streams
    return json.dumps({"status": "ok", "output": "".join(output.parts), "error": error})
`;

/**
 * Imports the big libraries that the code uses. scikit-learn alone needs up to ten seconds, which would eat most of
 * the time limit of a run; here it belongs to the loading, which goes on while the learner reads the task.
 */
const IMPORT_BIG_LIBRARIES = String.raw`
def import_big_libraries(source):
    import ast, importlib
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            names = [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
            names = [node.module]
        else:
            continue
        for name in names:
            if name.split(".")[0] in ("numpy", "scipy", "pandas", "sklearn"):
                try:
                    importlib.import_module(name)
                except Exception:
                    pass  # the program will show the error itself

import_big_libraries
`;

/**
 * Downloads the packages that the code imports and Pyodide ships. Unknown modules fail later, with Python's own error.
 * `importNow: false` only downloads: when one interpreter runs several programs, the packages of all of them must be
 * there before the first import, because pandas looks for its optional helpers (pyarrow) only once.
 */
export async function loadPythonPackages(py: PyodideInterface, code: string, { importNow = true } = {}) {
  try {
    const options = { messageCallback: () => {}, errorCallback: (m: string) => console.error(m) };
    await py.loadPackagesFromImports(code, options);
    // WebAssembly has no system database of time zones, and no import tells that the code needs one.
    if (/ZoneInfo|zoneinfo|\btz_(convert|localize)\b|\btz\s*=/.test(code)) await py.loadPackage("tzdata", options);
    if (importNow && /sklearn|scipy|pandas/.test(code)) py.runPython(IMPORT_BIG_LIBRARIES, { globals: py.runPython("dict()") })(code);
  } catch (e) {
    // Code that doesn't parse has no imports to look for: running it reports the syntax error.
    if (!(e instanceof Error && e.message.includes("SyntaxError"))) throw e;
  }
}

/** Runs the program once. An interpreter keeps imported modules and files, so use a new one for every run. */
export async function runPython(py: PyodideInterface, code: string): Promise<PythonRunResult> {
  if (code.length > MAX_PYTHON_CODE) return { status: "unavailable", reason: "too-large" };
  const namespace = py.runPython("dict()");
  py.runPython(RUNNER, { globals: namespace });
  return JSON.parse(await namespace.get("run")(code)) as PythonRunResult;
}
