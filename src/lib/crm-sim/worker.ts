/// <reference lib="webworker" />
/** Runs one CRM session in a worker: learners' scripts can't reach the page, and a runaway loop can be killed. */
import { applyWork, CrmSession, prepareSession, runCrmChecks, type CrmModel, type CrmRun, type CrmSpec, type Entry } from "./index";

/** What a session starts from: an environment, the learner's code (form and plugin modes) and commands to replay. */
export type CrmStart = { spec: Omit<CrmSpec, "checks"> | null; code?: string; commands: string[] };

export type CrmRequest = { id: number } & (
  | { type: "start"; start: CrmStart }
  | { type: "run"; command: string }
  | { type: "check"; spec: CrmSpec; code: string }
);
export type CrmReply =
  | { type: "ready" }
  | { type: "model"; id: number; model: CrmModel; entry: Entry | null; codeError: string | null }
  | { type: "checked"; id: number; run: CrmRun };

let session = new CrmSession();
/** Requests run one at a time, in order. */
let queue = Promise.resolve();

const send = (reply: CrmReply) => self.postMessage(reply);

async function start({ spec, code, commands }: CrmStart): Promise<string | null> {
  const full: CrmSpec = { mode: "app", ...spec, checks: [] };
  let error: string | null = null;
  try {
    session = await prepareSession(full);
    if (code !== undefined && (full.mode === "form" || full.mode === "plugin")) await applyWork(session, full, code);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  for (const c of commands) await session.run(c);
  return error;
}

async function handle(request: CrmRequest) {
  if (request.type === "check") return send({ type: "checked", id: request.id, run: await runCrmChecks(request.spec, request.code) });
  let entry: Entry | null = null;
  let codeError: string | null = null;
  if (request.type === "start") codeError = await start(request.start);
  else entry = await session.run(request.command);
  send({ type: "model", id: request.id, model: session.model(), entry, codeError });
}

// Rejections in learners' scripts must not stop the worker.
self.addEventListener("unhandledrejection", (e) => e.preventDefault());
self.onmessage = (event: MessageEvent<CrmRequest>) => {
  queue = queue.then(() => handle(event.data)).catch((e) => console.error(e));
};

send({ type: "ready" });
