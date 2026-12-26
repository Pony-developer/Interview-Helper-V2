"use client";

import type { PythonRunResult } from "./python";
import type { PythonWorkerMessage, PythonWorkerRequest } from "./python-worker";

/** How long a program may run once Python and its packages are loaded. Importing FastAPI alone takes a few seconds on a slow phone. */
const RUN_TIMEOUT_MS = 15_000;
/** The first load downloads Python (about 6 MB compressed) and the packages of the practice. */
const LOAD_TIMEOUT_MS = 90_000;

let warm: { worker: Worker; code: string } | null = null;

function warmUp(code: string) {
  const worker = new Worker(new URL("./python-worker.ts", import.meta.url), { type: "module" });
  worker.postMessage({ type: "prepare", code } satisfies PythonWorkerRequest);
  warm = { worker, code };
}

/** Starts downloading Python and the packages that the code imports ahead of the first run. */
export function preloadPython(code: string) {
  if (typeof window !== "undefined" && !warm) warmUp(code);
}

/**
 * Runs the program in a worker of its own, so one run can't leak modules, files or settings into the next.
 * Starting Python takes a second or two, so the worker for the next run starts as soon as this run ends.
 */
export function runPythonInBrowser(code: string): Promise<PythonRunResult> {
  if (!warm) warmUp(code);
  const { worker } = warm!;
  warm = null;
  return new Promise((resolve) => {
    const finish = (result: PythonRunResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
      // After a failed download the next run tries again by itself.
      if (result.status !== "unavailable" || result.reason !== "load") preloadPython(code);
    };
    let timer = setTimeout(() => finish({ status: "unavailable", reason: "load" }), LOAD_TIMEOUT_MS);
    worker.addEventListener("message", (e: MessageEvent<PythonWorkerMessage>) => {
      if (e.data.type === "result") return finish(e.data.result);
      if (e.data.type === "load-error") {
        console.error("Python failed to load", e.data.message);
        return finish({ status: "unavailable", reason: "load" });
      }
      if (e.data.type !== "started") return;
      clearTimeout(timer);
      timer = setTimeout(() => finish({ status: "unavailable", reason: "timeout" }), RUN_TIMEOUT_MS);
    });
    worker.addEventListener("error", (e) => {
      console.error("Python worker error", e.message);
      finish({ status: "unavailable", reason: "load" });
    });
    worker.postMessage({ type: "run", code } satisfies PythonWorkerRequest);
  });
}
