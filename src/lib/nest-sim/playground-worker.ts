/// <reference lib="webworker" />
/**
 * The worker of the NestJS playground. Unlike a practice run, it keeps the application alive: "boot" runs the
 * program until it calls app.listen(), then every "request" goes to that application, and the console output
 * printed while it is handled comes back with the response.
 */
import { HIDDEN } from "../runner/js";
import { errorText, formatLog } from "../runner/js-inspect";
import { transpileTs } from "../runner/ts";
import { createNestRuntime } from "./index";
import type { NestApplication } from "./application";
import type { RawResponse } from "./http";

export type PlaygroundRoute = { method: string; path: string };
export type PlaygroundRequest =
  | { type: "boot"; code: string }
  | { type: "request"; id: number; method: string; url: string; headers: Record<string, string>; body?: unknown };
export type PlaygroundMessage =
  | { type: "ready" }
  | { type: "booted"; logs: string[]; error: string | null; routes: PlaygroundRoute[]; listening: boolean }
  | { type: "response"; id: number; logs: string[]; response: RawResponse | null; error: string | null };

type AsyncFunctionCtor = new (...args: string[]) => (...args: unknown[]) => Promise<unknown>;
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as AsyncFunctionCtor;

let app: NestApplication | null = null;
let logs: string[] = [];
const print = (...args: unknown[]) => {
  if (logs.length < 500) logs.push(formatLog(args));
};
const consoleLike = { log: print, info: print, warn: print, error: print, debug: print, trace: print, dir: (v: unknown) => print(v), table: (v: unknown) => print(v) };
const describe = (e: unknown) => (e instanceof Error ? errorText(e) : `Uncaught ${formatLog([e])}`);

self.addEventListener("unhandledrejection", (e) => {
  e.preventDefault();
  print(describe(e.reason));
});

const post = (message: PlaygroundMessage) => self.postMessage(message);

async function boot(code: string) {
  logs = [];
  app = null;
  const compiled = await transpileTs(code);
  if (!compiled.ok) return post({ type: "booted", logs, error: compiled.message, routes: [], listening: false });
  const runtime = createNestRuntime({ print, onListen: (a) => (app = a) });
  let error: string | null = null;
  try {
    const program = new AsyncFunction("console", "__nestRequire", ...HIDDEN, `"use strict"; return (async () => {\n${compiled.code}\n})();`);
    await program(consoleLike, runtime.require, ...HIDDEN.map(() => undefined));
  } catch (e) {
    error = describe(e);
  }
  // onListen() set it while the program ran.
  const listening = app as NestApplication | null;
  post({ type: "booted", logs, error, routes: listening?.routeTable() ?? [], listening: !!listening });
}

async function handle(req: Extract<PlaygroundRequest, { type: "request" }>) {
  logs = [];
  if (!app) return post({ type: "response", id: req.id, logs, response: null, error: "The application isn't listening: call await app.listen(3000) at the end." });
  try {
    const response = await app.getHttpServer().__handle({ method: req.method, url: req.url, headers: req.headers, body: req.body });
    post({ type: "response", id: req.id, logs, response, error: null });
  } catch (e) {
    post({ type: "response", id: req.id, logs, response: null, error: describe(e) });
  }
}

self.onmessage = (event: MessageEvent<PlaygroundRequest>) => {
  if (event.data.type === "boot") void boot(event.data.code);
  else void handle(event.data);
};

post({ type: "ready" });
