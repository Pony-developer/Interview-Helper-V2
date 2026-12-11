"use client";

import type { CrmRun, CrmSpec } from "./checks";
import type { CrmModel, Entry } from "./session";
import type { CrmReply, CrmRequest, CrmStart } from "./worker";

const LOAD_TIMEOUT_MS = 30_000;
/** How long one command may take: more means an endless loop in a script. */
const RUN_TIMEOUT_MS = 6_000;

export type { CrmStart };
export type CrmFailure = "load" | "timeout";
export type ModelReply = { model: CrmModel; entry: Entry | null; codeError: string | null };
type Outgoing = CrmRequest extends infer R ? (R extends { id: number } ? Omit<R, "id"> : never) : never;

/** A CRM session running in its own worker. Once a request fails, the worker is gone: start a new one. */
export class CrmWorker {
  private worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  private seq = 0;
  private waiting = new Map<number, { resolve: (reply: CrmReply) => void; reject: (why: CrmFailure) => void }>();
  private ready: Promise<void>;
  private dead: CrmFailure | null = null;

  constructor() {
    this.ready = new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.kill("load"), LOAD_TIMEOUT_MS);
      this.waiting.set(0, { resolve: () => resolve(), reject });
      this.worker.addEventListener("message", (e: MessageEvent<CrmReply>) => {
        clearTimeout(timer);
        const id = e.data.type === "ready" ? 0 : e.data.id;
        this.waiting.get(id)?.resolve(e.data);
        this.waiting.delete(id);
      });
    });
    // Whoever sends a request sees the failure; nobody may be waiting yet.
    this.ready.catch(() => {});
    this.worker.addEventListener("error", (e) => {
      console.error("CRM emulator worker error", e.message);
      this.kill("load");
    });
  }

  private async send(message: Outgoing): Promise<CrmReply> {
    await this.ready;
    if (this.dead) throw this.dead;
    const id = ++this.seq;
    return new Promise<CrmReply>((resolve, reject) => {
      const timer = setTimeout(() => this.kill("timeout"), RUN_TIMEOUT_MS);
      const done = <T,>(then: (value: T) => void) => (value: T) => {
        clearTimeout(timer);
        then(value);
      };
      this.waiting.set(id, { resolve: done(resolve), reject: done(reject) });
      this.worker.postMessage({ ...message, id } as CrmRequest);
    });
  }

  private async model(message: Outgoing): Promise<ModelReply> {
    const reply = await this.send(message);
    if (reply.type !== "model") throw new Error("unexpected reply");
    return reply;
  }

  start(start: CrmStart) {
    return this.model({ type: "start", start });
  }
  run(command: string) {
    return this.model({ type: "run", command });
  }
  async check(spec: CrmSpec, code: string): Promise<CrmRun> {
    const reply = await this.send({ type: "check", spec, code });
    if (reply.type !== "checked") throw new Error("unexpected reply");
    return reply.run;
  }

  kill(why: CrmFailure = "load") {
    if (this.dead) return;
    this.dead = why;
    this.worker.terminate();
    for (const w of this.waiting.values()) w.reject(why);
    this.waiting.clear();
  }
}

/** Grades a practice in a worker of its own. */
export async function checkCrmInBrowser(spec: CrmSpec, code: string): Promise<CrmRun | CrmFailure> {
  const worker = new CrmWorker();
  try {
    return await worker.check(spec, code);
  } catch (e) {
    return e === "timeout" ? "timeout" : "load";
  } finally {
    worker.kill();
  }
}
