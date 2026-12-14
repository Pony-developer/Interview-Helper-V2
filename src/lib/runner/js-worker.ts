/// <reference lib="webworker" />
/**
 * Runs one JavaScript or TypeScript practice in a worker: no DOM or page storage, and the page can kill a runaway loop.
 * A TypeScript program that imports "@nestjs/..." gets the NestJS simulator (src/lib/nest-sim).
 */
import { runJs, type JsRunResult } from "./js";

/** "started" is sent once the program begins to run (after a TypeScript program has been compiled). */
export type JsWorkerMessage = { type: "ready" } | { type: "started" } | { type: "result"; result: JsRunResult };
export type JsWorkerRequest = { code: string; typescript: boolean };

self.onmessage = async (event: MessageEvent<JsWorkerRequest>) => {
  let code = event.data.code;
  let extend: Parameters<typeof runJs>[2];
  if (event.data.typescript) {
    // Loaded on demand: the compiler is large, and JavaScript practices don't need it.
    const { transpileTs } = await import("./ts");
    const compiled = await transpileTs(code);
    if (!compiled.ok) {
      self.postMessage({ type: "result", result: { status: "syntax-error", message: compiled.message } } satisfies JsWorkerMessage);
      return;
    }
    code = compiled.code;
    if (compiled.nest) {
      const { createNestRuntime } = await import("../nest-sim");
      extend = ({ print }) => ({ __nestRequire: createNestRuntime({ print }).require });
    }
  }
  self.postMessage({ type: "started" } satisfies JsWorkerMessage);
  const result = await runJs(code, (listener) => {
    const onReject = (e: PromiseRejectionEvent) => {
      e.preventDefault();
      listener(e.reason);
    };
    self.addEventListener("unhandledrejection", onReject);
    return () => self.removeEventListener("unhandledrejection", onReject);
  }, extend);
  self.postMessage({ type: "result", result } satisfies JsWorkerMessage);
};

self.postMessage({ type: "ready" } satisfies JsWorkerMessage);
