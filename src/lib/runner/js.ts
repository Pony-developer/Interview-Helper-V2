/**
 * Runs a JavaScript practice and collects what it prints. The same code runs in the learner's browser
 * (js-worker.ts) and in Node, where scripts/verify-js-practice.ts checks every reference solution.
 *
 * The program is the body of a strict-mode async function, so top-level `await` works and `this` is
 * undefined, as in an ES module. The run ends once the body has finished and no timer is pending.
 * Timers that never end are stopped after a few seconds. A synchronous infinite loop can't be stopped
 * from inside: the caller has to kill the worker.
 */
import { errorText, formatLog } from "./js-inspect";

export type JsRunResult =
  | { status: "ok"; output: string; error: string | null }
  | { status: "syntax-error"; message: string }
  | { status: "unavailable"; reason: "timeout" | "load" | "too-large" };

export const MAX_JS_CODE = 50_000;
const MAX_OUTPUT = 20_000;
/** How long a program may wait for a promise with no timer left to resolve it. */
const STUCK_MS = 400;
/** A program whose timers never end is stopped here, before js-client kills the worker and its output is lost. */
const TIME_LIMIT_MS = 4_000;

type Fn = (...args: unknown[]) => unknown;
type AsyncFunctionCtor = new (...args: string[]) => (...args: unknown[]) => Promise<unknown>;
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as AsyncFunctionCtor;

const describeError = (e: unknown) => (e instanceof Error ? errorText(e) : `Uncaught ${formatLog([e])}`);

/** Network and storage: hidden from practice code, which only needs the language itself. */
export const HIDDEN = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "postMessage", "process", "require"];

export async function runJs(
  code: string,
  /** Subscribes to unhandled rejections of the environment; returns the unsubscribe function. */
  onUnhandledRejection: (listener: (reason: unknown) => void) => () => void = () => () => {},
  /** Extra globals for the program, made with its console (the NestJS simulator prints Nest's logs through it). */
  extend?: (env: { print: (...args: unknown[]) => void }) => Record<string, unknown>,
): Promise<JsRunResult> {
  if (code.length > MAX_JS_CODE) return { status: "unavailable", reason: "too-large" };

  const lines: string[] = [];
  let size = 0;
  let indent = "";
  let fatal: { error: unknown } | null = null;
  const fail = (error: unknown) => {
    fatal ??= { error };
  };
  const print = (...args: unknown[]) => {
    if (fatal || size > MAX_OUTPUT) return;
    const text = formatLog(args).replace(/^/gm, indent);
    size += text.length + 1;
    lines.push(size > MAX_OUTPUT ? "… output truncated" : text);
  };
  const counts = new Map<string, number>();
  const consoleLike = {
    log: print,
    info: print,
    debug: print,
    warn: print,
    error: print,
    dir: (v: unknown) => print(v),
    table: (v: unknown) => print(v),
    trace: print,
    assert: (ok: unknown, ...args: unknown[]) => {
      if (!ok) print("Assertion failed" + (args.length ? ":" : ""), ...args);
    },
    count: (label = "default") => {
      counts.set(label, (counts.get(label) ?? 0) + 1);
      print(`${label}: ${counts.get(label)}`);
    },
    group: (...args: unknown[]) => {
      if (args.length) print(...args);
      indent += "  ";
    },
    groupEnd: () => {
      indent = indent.slice(2);
    },
    time: () => {},
    timeEnd: () => {},
  };

  // Timers are tracked to know when the program is done; an exception in a callback ends the program.
  const timers = new Map<unknown, () => void>();
  const guard =
    (fn: unknown, args: unknown[] = []) =>
    () => {
      if (fatal) return;
      try {
        if (typeof fn === "function") (fn as Fn)(...args);
      } catch (e) {
        fail(e);
      }
    };
  const startTimeout = (fn: unknown, ms?: number, ...args: unknown[]) => {
    const id: unknown = setTimeout(() => {
      timers.delete(id);
      guard(fn, args)();
    }, ms);
    timers.set(id, () => clearTimeout(id as number));
    return id;
  };
  const startInterval = (fn: unknown, ms?: number, ...args: unknown[]) => {
    const id: unknown = setInterval(guard(fn, args), ms);
    timers.set(id, () => clearInterval(id as number));
    return id;
  };
  const clear = (id: unknown) => {
    timers.get(id)?.();
    timers.delete(id);
  };
  const microtask = (fn: unknown) => queueMicrotask(guard(fn));

  const globals: Record<string, unknown> = {
    console: consoleLike,
    setTimeout: startTimeout,
    setInterval: startInterval,
    clearTimeout: clear,
    clearInterval: clear,
    queueMicrotask: microtask,
  };
  for (const name of HIDDEN) globals[name] = undefined;
  if (extend) Object.assign(globals, extend({ print }));

  let program: (...args: unknown[]) => Promise<unknown>;
  try {
    program = new AsyncFunction(...Object.keys(globals), `"use strict"; return (async () => {\n${code}\n})();`);
  } catch (e) {
    return { status: "syntax-error", message: describeError(e) };
  }

  const unsubscribe = onUnhandledRejection(fail);
  let finished = false;
  program(...Object.values(globals)).then(
    () => {
      finished = true;
    },
    (e) => {
      finished = true;
      fail(e);
    },
  );

  const macrotask = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));
  const deadline = Date.now() + TIME_LIMIT_MS;
  let idleSince: number | null = null;
  for (;;) {
    await macrotask();
    await macrotask();
    if (fatal) break;
    if (timers.size > 0) {
      if (Date.now() > deadline) {
        fail(new Error("the program is still running: a timer or an interval was never stopped"));
        break;
      }
      idleSince = null;
      await macrotask(2);
      continue;
    }
    if (finished) break;
    idleSince ??= Date.now();
    if (Date.now() - idleSince > STUCK_MS) {
      fail(new Error("the program is waiting for a promise that never settles"));
      break;
    }
    await macrotask(5);
  }
  for (const stop of timers.values()) stop();
  unsubscribe();

  const error = (fatal as { error: unknown } | null)?.error;
  return { status: "ok", output: lines.join("\n") + (lines.length ? "\n" : ""), error: fatal ? describeError(error) : null };
}
