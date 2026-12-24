"use client";

import { Play, RotateCcw, Send, TerminalSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CodeEditor } from "@/components/admin/CodeEditor";
import type { PlaygroundMessage, PlaygroundRequest, PlaygroundRoute } from "@/lib/nest-sim/playground-worker";
import type { RawResponse } from "@/lib/nest-sim/http";
import { NEST_SAMPLE_KEYS, NEST_SAMPLES, type NestSampleKey, type SampleRequest } from "@/lib/nest-sim/samples";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const BOOT_TIMEOUT_MS = 30_000;
const REQUEST_TIMEOUT_MS = 5_000;

type AppState = { status: "idle" } | { status: "booting" } | { status: "running"; routes: PlaygroundRoute[] } | { status: "failed"; error: string };
type Exchange = { request: string; response: RawResponse | null; error: string | null; logs: string[] };

function parseHeaders(text: string) {
  const headers: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) headers[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
  }
  return headers;
}

function prettyBody(response: RawResponse) {
  if (typeof response.body === "string") return response.body;
  return JSON.stringify(response.body, null, 2);
}

const statusTone = (status: number) => (status < 300 ? "bg-gold-500 text-forest-950" : status < 400 ? "bg-white/20 text-white" : "bg-[#f4a39a] text-forest-950");

/** The NestJS sandbox: edit a one-file application, start it, and send it HTTP requests. */
export function NestPlayground() {
  const t = useTranslations("nestPlayground");
  const [sample, setSample] = useState<NestSampleKey>("basics");
  const [code, setCode] = useState(NEST_SAMPLES.basics.code);
  const [app, setApp] = useState<AppState>({ status: "idle" });
  const [bootLogs, setBootLogs] = useState<string[]>([]);
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("/cats");
  const [headers, setHeaders] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, (m: Extract<PlaygroundMessage, { type: "response" }>) => void>());
  const nextId = useRef(1);

  const stop = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
    pending.current.clear();
  }, []);

  useEffect(() => stop, [stop]);

  const boot = useCallback(
    (source: string) => {
      stop();
      setApp({ status: "booting" });
      setBootLogs([]);
      setExchanges([]);
      const w = new Worker(new URL("../../lib/nest-sim/playground-worker.ts", import.meta.url), { type: "module" });
      worker.current = w;
      const timer = setTimeout(() => {
        stop();
        setApp({ status: "failed", error: t("bootTimeout") });
      }, BOOT_TIMEOUT_MS);
      w.addEventListener("message", (e: MessageEvent<PlaygroundMessage>) => {
        const m = e.data;
        if (m.type === "ready") w.postMessage({ type: "boot", code: source } satisfies PlaygroundRequest);
        else if (m.type === "booted") {
          clearTimeout(timer);
          setBootLogs(m.logs);
          if (m.error) setApp({ status: "failed", error: m.error });
          else if (!m.listening) setApp({ status: "failed", error: t("notListening") });
          else setApp({ status: "running", routes: m.routes });
        } else if (m.type === "response") {
          pending.current.get(m.id)?.(m);
          pending.current.delete(m.id);
        }
      });
      w.addEventListener("error", () => {
        clearTimeout(timer);
        stop();
        setApp({ status: "failed", error: t("loadFailed") });
      });
    },
    [stop, t],
  );

  // Start the first sample once, so the page opens with a running application.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    boot(NEST_SAMPLES.basics.code);
  }, [boot]);

  function chooseSample(key: NestSampleKey) {
    setSample(key);
    setCode(NEST_SAMPLES[key].code);
    applyRequest(NEST_SAMPLES[key].requests[0]);
    boot(NEST_SAMPLES[key].code);
  }

  function applyRequest(r: SampleRequest) {
    setMethod(r.method);
    setUrl(r.url);
    setHeaders(r.headers ?? "");
    setBody(r.body ?? "");
  }

  async function send(override?: SampleRequest) {
    const w = worker.current;
    if (!w || app.status !== "running" || sending) return;
    const r = override ?? { label: "", method, url, headers, body };
    if (override) applyRequest(override);
    let parsedBody: unknown;
    if (r.body?.trim() && r.method !== "GET") {
      try {
        parsedBody = JSON.parse(r.body);
      } catch {
        setExchanges((list) => [{ request: `${r.method} ${r.url}`, response: null, error: t("badJson"), logs: [] }, ...list].slice(0, 20));
        return;
      }
    }
    setSending(true);
    const id = nextId.current++;
    const message = await new Promise<Extract<PlaygroundMessage, { type: "response" }> | null>((resolve) => {
      const timer = setTimeout(() => {
        pending.current.delete(id);
        resolve(null);
      }, REQUEST_TIMEOUT_MS);
      pending.current.set(id, (m) => {
        clearTimeout(timer);
        resolve(m);
      });
      w.postMessage({ type: "request", id, method: r.method, url: r.url || "/", headers: parseHeaders(r.headers ?? ""), body: parsedBody } satisfies PlaygroundRequest);
    });
    setSending(false);
    if (!message) {
      stop();
      setApp({ status: "failed", error: t("requestTimeout") });
      return;
    }
    setExchanges((list) => [{ request: `${r.method} ${r.url || "/"}`, response: message.response, error: message.error, logs: message.logs }, ...list].slice(0, 20));
  }

  function onEditorKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.stopPropagation();
      boot(code);
    }
  }

  const running = app.status === "running";
  const latest = exchanges[0];

  return (
    <div className="space-y-6">
      <div role="radiogroup" aria-label={t("scenario")} className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-forest-700">{t("scenario")}:</span>
        {NEST_SAMPLE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={sample === key}
            onClick={() => chooseSample(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ring-1 transition ${
              sample === key ? "bg-forest-700 text-white ring-forest-700" : "bg-white text-forest-700 ring-paper-3 hover:ring-forest-600"
            }`}
          >
            {t(`scenarios.${key}`)}
          </button>
        ))}
      </div>
      <p className="max-w-4xl text-sm leading-relaxed text-ink-muted">{t(`scenarioHints.${sample}`)}</p>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* The application */}
        <div className="overflow-hidden rounded-3xl bg-forest-900 shadow-lift ring-1 ring-forest-800" onKeyDownCapture={onEditorKey}>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/10 px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-2">
              <span aria-hidden className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              </span>
              <span className="ml-2 rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-forest-50">main.ts</span>
              <span
                className={`ml-1 rounded-full px-2.5 py-0.5 font-mono text-[0.7rem] font-semibold ${
                  running ? "bg-gold-500/20 text-gold-300" : app.status === "failed" ? "bg-[#f4a39a]/20 text-[#f4a39a]" : "bg-white/10 text-forest-200"
                }`}
              >
                {t(`state.${app.status}`)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCode(NEST_SAMPLES[sample].code);
                boot(NEST_SAMPLES[sample].code);
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold text-forest-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw aria-hidden className="h-3.5 w-3.5" />
              {t("reset")}
            </button>
          </div>
          <div className="p-2 sm:p-3">
            <CodeEditor value={code} onChange={setCode} language="typescript" rows={30} ariaLabel={t("editor")} />
          </div>
          <div className="flex flex-col gap-3 border-t border-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs leading-relaxed text-forest-200">{t("runHint")}</p>
            <button
              type="button"
              onClick={() => boot(code)}
              disabled={app.status === "booting"}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 font-bold text-forest-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play aria-hidden className="h-4 w-4 fill-current" />
              {app.status === "booting" ? t("starting") : running ? t("restart") : t("start")}
              <kbd className="hidden rounded border border-forest-950/20 px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold sm:inline">Ctrl+Enter</kbd>
            </button>
          </div>
          {app.status === "failed" || bootLogs.length ? (
            <div className="space-y-2 border-t border-white/10 px-4 py-3 sm:px-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold-300">{t("startupLog")}</p>
              {bootLogs.length ? (
                <pre className="max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-forest-100">{bootLogs.join("\n")}</pre>
              ) : null}
              {app.status === "failed" ? (
                <pre role="alert" className="max-h-60 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#f4a39a]">
                  {app.error}
                </pre>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Requests */}
        <div className="space-y-5">
          <section aria-labelledby="nest-request" className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-paper-3">
            <h2 id="nest-request" className="font-display text-lg font-bold text-forest-700">
              {t("request")}
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {NEST_SAMPLES[sample].requests.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  disabled={!running || sending}
                  onClick={() => void send(r)}
                  className="rounded-full bg-paper px-3 py-1 pointer-coarse:min-h-10 font-mono text-xs font-semibold text-forest-700 ring-1 ring-paper-3 transition hover:ring-forest-600 disabled:opacity-50"
                >
                  {r.label}
                </button>
              ))}
            </div>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <div className="flex flex-wrap gap-2">
                <label className="sr-only" htmlFor="nest-method">
                  {t("method")}
                </label>
                <select
                  id="nest-method"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="rounded-xl border border-paper-3 bg-paper px-2 py-2 font-mono text-sm font-semibold text-forest-700"
                >
                  {METHODS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <label className="sr-only" htmlFor="nest-url">
                  {t("url")}
                </label>
                <input
                  id="nest-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  list="nest-routes"
                  spellCheck={false}
                  className="min-w-0 flex-1 basis-40 rounded-xl border border-paper-3 bg-paper px-3 py-2 font-mono text-sm text-ink"
                />
                <datalist id="nest-routes">
                  {running ? app.routes.map((r) => <option key={`${r.method} ${r.path}`} value={r.path} />) : null}
                </datalist>
                <button
                  type="submit"
                  disabled={!running || sending}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest-700 px-4 max-sm:grow py-2 text-sm font-semibold text-white transition hover:bg-forest-600 disabled:opacity-50"
                >
                  <Send aria-hidden className="h-4 w-4" />
                  {sending ? t("sending") : t("send")}
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="nest-headers" className="text-xs font-semibold text-forest-700">
                    {t("headers")}
                  </label>
                  <textarea
                    id="nest-headers"
                    value={headers}
                    onChange={(e) => setHeaders(e.target.value)}
                    rows={4}
                    placeholder="Authorization: Bearer alice-token"
                    spellCheck={false}
                    className="mt-1 w-full rounded-xl border border-paper-3 bg-paper px-3 py-2 font-mono text-xs text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="nest-body" className="text-xs font-semibold text-forest-700">
                    {t("body")}
                  </label>
                  <textarea
                    id="nest-body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={4}
                    placeholder='{ "name": "Felix" }'
                    spellCheck={false}
                    className="mt-1 w-full rounded-xl border border-paper-3 bg-paper px-3 py-2 font-mono text-xs text-ink"
                  />
                </div>
              </div>
            </form>
            {running && app.routes.length ? (
              <details className="mt-3 text-xs text-ink-muted">
                <summary className="cursor-pointer font-semibold text-forest-700">{t("routes", { count: app.routes.length })}</summary>
                <ul className="mt-2 space-y-1 font-mono">
                  {app.routes.map((r) => (
                    <li key={`${r.method} ${r.path}`}>
                      <button
                        type="button"
                        className="hover:text-forest-700 hover:underline"
                        onClick={() => {
                          setMethod(r.method === "ALL" ? "GET" : r.method);
                          setUrl(r.path);
                        }}
                      >
                        {r.method} {r.path}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </section>

          <section aria-live="polite" aria-labelledby="nest-response" className="overflow-hidden rounded-3xl bg-forest-950 text-forest-50 shadow-card">
            <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
              <h2 id="nest-response" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-gold-300">
                <TerminalSquare aria-hidden className="h-4 w-4" />
                {t("response")}
              </h2>
              {latest?.response ? (
                <span className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${statusTone(latest.response.status)}`}>{latest.response.status}</span>
              ) : null}
            </header>
            <div className="space-y-4 px-5 py-4">
              {!latest ? (
                <p className="text-sm italic text-forest-200">{running ? t("noResponse") : t("notRunning")}</p>
              ) : (
                <>
                  <p className="font-mono text-xs text-forest-200">{latest.request}</p>
                  {latest.error ? <pre className="whitespace-pre-wrap font-mono text-sm text-[#f4a39a]">{latest.error}</pre> : null}
                  {latest.response ? (
                    <>
                      <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-black/25 p-4 font-mono text-sm leading-relaxed">
                        {prettyBody(latest.response) || <span className="italic text-forest-200">{t("emptyBody")}</span>}
                      </pre>
                      <details className="text-xs">
                        <summary className="cursor-pointer text-forest-200">{t("responseHeaders")}</summary>
                        <pre className="mt-2 whitespace-pre-wrap font-mono text-forest-100">
                          {Object.entries(latest.response.headers)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join("\n")}
                        </pre>
                      </details>
                    </>
                  ) : null}
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold-300">{t("console")}</p>
                    <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-forest-100">
                      {latest.logs.length ? latest.logs.join("\n") : <span className="italic text-forest-200">{t("consoleEmpty")}</span>}
                    </pre>
                  </div>
                </>
              )}
            </div>
            {exchanges.length > 1 ? (
              <details className="border-t border-white/10 px-5 py-3 text-xs">
                <summary className="cursor-pointer text-forest-200">{t("history", { count: exchanges.length - 1 })}</summary>
                <ul className="mt-2 space-y-1 font-mono text-forest-100">
                  {exchanges.slice(1).map((x, i) => (
                    <li key={i}>
                      {x.response?.status ?? "—"} {x.request}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
