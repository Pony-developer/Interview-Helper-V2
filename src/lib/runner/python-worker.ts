/// <reference lib="webworker" />
/**
 * Runs one Python practice in a worker: no DOM or page storage, and the page can kill a runaway loop.
 * The interpreter and the packages come from the jsDelivr CDN, as the Pyodide docs recommend; the npm package is
 * only used in Node (python-node.ts) and must have the same version.
 */
import { loadPythonPackages, PYODIDE_VERSION, PYTHON_ENV, runPython, type PythonRunResult } from "./python";
import { HIDDEN } from "./js";

/** "prepare" loads Python and the packages of the starter code ahead of time; "run" runs a program, once per worker. */
export type PythonWorkerRequest = { type: "prepare" | "run"; code: string };
/** "started" is sent once everything is downloaded and the program begins to run. */
export type PythonWorkerMessage =
  | { type: "ready" }
  | { type: "load-error"; message: string }
  | { type: "started" }
  | { type: "result"; result: PythonRunResult };

const send = self.postMessage.bind(self) as (message: PythonWorkerMessage) => void;
const CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

async function load() {
  // The bundler starts module workers as classic ones, and Pyodide refuses to run where importScripts works. All it
  // needs is import(), which classic workers have too. Nothing in this file needs importScripts from here on.
  self.importScripts = () => {
    throw new TypeError("importScripts is turned off");
  };
  const { loadPyodide } = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${CDN}pyodide.mjs`)) as typeof import("pyodide");
  return loadPyodide({ indexURL: CDN, env: PYTHON_ENV });
}

const python = load();
// A failed download is reported in answer to the first message.
python.catch(() => {});

self.onmessage = async (event: MessageEvent<PythonWorkerRequest>) => {
  const { type, code } = event.data;
  try {
    const py = await python;
    await loadPythonPackages(py, code);
    if (type === "prepare") return send({ type: "ready" });
    // Practices need the language, not the network: Python code can reach these through the js module.
    for (const name of HIDDEN) Object.defineProperty(self, name, { value: undefined, configurable: true });
    send({ type: "started" });
    send({ type: "result", result: await runPython(py, code) });
  } catch (e) {
    send({ type: "load-error", message: String(e) });
  }
};
