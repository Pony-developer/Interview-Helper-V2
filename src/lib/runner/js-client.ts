"use client";

import type { JsRunResult } from "./js";
import type { JsWorkerMessage } from "./js-worker";

/** How long a program may run once the worker has started. */
const RUN_TIMEOUT_MS = 5_000;
const LOAD_TIMEOUT_MS = 30_000;

/** Runs the code in a brand-new worker, so one run can't leak state into the next. */
export function runJsInBrowser(code: string): Promise<JsRunResult> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./js-worker.ts", import.meta.url), { type: "module" });
    const finish = (result: JsRunResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    let timer = setTimeout(() => finish({ status: "unavailable", reason: "load" }), LOAD_TIMEOUT_MS);
    worker.addEventListener("message", (e: MessageEvent<JsWorkerMessage>) => {
      if (e.data.type === "result") return finish(e.data.result);
      clearTimeout(timer);
      timer = setTimeout(() => finish({ status: "unavailable", reason: "timeout" }), RUN_TIMEOUT_MS);
      worker.postMessage(code);
    });
    worker.addEventListener("error", (e) => {
      console.error("JavaScript worker error", e.message);
      finish({ status: "unavailable", reason: "load" });
    });
  });
}
