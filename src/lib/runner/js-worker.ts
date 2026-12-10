/// <reference lib="webworker" />
/** Runs one JavaScript practice in a worker: no DOM or page storage, and the page can kill a runaway loop. */
import { runJs, type JsRunResult } from "./js";

export type JsWorkerMessage = { type: "ready" } | { type: "result"; result: JsRunResult };

self.onmessage = async (event: MessageEvent<string>) => {
  const result = await runJs(event.data, (listener) => {
    const onReject = (e: PromiseRejectionEvent) => {
      e.preventDefault();
      listener(e.reason);
    };
    self.addEventListener("unhandledrejection", onReject);
    return () => self.removeEventListener("unhandledrejection", onReject);
  });
  self.postMessage({ type: "result", result } satisfies JsWorkerMessage);
};

self.postMessage({ type: "ready" } satisfies JsWorkerMessage);
