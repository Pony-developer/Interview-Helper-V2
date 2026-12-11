"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { CrmModel, Entry, Grid } from "@/lib/crm-sim";
import type { Crm } from "./useCrm";

const TABS = ["console", "events", "code", "columns"] as const;
type Tab = (typeof TABS)[number];

/** The developer tools of the CRM emulator: console, event pipeline, plug-ins and the columns of the open table. */
export function CrmTools({ model, run, height = "20rem" }: { model: CrmModel; run: Crm["run"]; height?: string }) {
  const t = useTranslations("crm");
  const [tab, setTab] = useState<Tab>("console");
  return (
    <section aria-label={t("tools.label")} className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-forest-950 text-forest-50 ring-1 ring-forest-800">
      <div role="tablist" aria-label={t("tools.label")} className="flex overflow-x-auto border-b border-white/10">
        {TABS.map((x) => (
          <button
            key={x}
            type="button"
            role="tab"
            aria-selected={tab === x}
            onClick={() => setTab(x)}
            className={`whitespace-nowrap px-4 py-2.5 text-xs font-semibold transition ${tab === x ? "border-b-2 border-gold-500 text-white" : "text-forest-200 hover:text-white"}`}
          >
            {t(`tools.${x}`)}
          </button>
        ))}
      </div>
      {tab === "console" ? (
        <Console entries={model.entries} run={run} height={height} />
      ) : (
        <div role="tabpanel" className="overflow-auto px-4 py-3 font-mono text-[0.78rem] leading-relaxed" style={{ height: `calc(${height} + 2.75rem)` }}>
          {tab === "events" ? <Events model={model} /> : tab === "code" ? <Code model={model} /> : <Columns model={model} />}
        </div>
      )}
    </section>
  );
}

export function GridTable({ grid }: { grid: Grid }) {
  return (
    <div className="my-1 overflow-x-auto">
      <table className="border-collapse text-[0.76rem]">
        <thead>
          <tr>
            {grid.columns.map((c, i) => (
              <th key={i} scope="col" className="border border-white/15 bg-white/5 px-2 py-1 text-left font-semibold text-gold-300">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, k) => (
                <td key={k} className="border border-white/15 px-2 py-1 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Console({ entries, run, height }: { entries: Entry[]; run: Crm["run"]; height: string }) {
  const t = useTranslations("crm");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [entries]);

  function submit() {
    const line = input.trim();
    if (!line) return;
    setHistory((h) => (h[h.length - 1] === line ? h : [...h, line]));
    setCursor(null);
    setInput("");
    void run(line);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp" && !input.includes("\n") && history.length) {
      e.preventDefault();
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown" && cursor !== null && !input.includes("\n")) {
      e.preventDefault();
      const next = cursor + 1;
      setCursor(next >= history.length ? null : next);
      setInput(history[next] ?? "");
    }
  }

  return (
    <div role="tabpanel" className="flex min-w-0 flex-col font-mono text-[0.8rem] leading-relaxed">
      <div
        ref={scroller}
        role="log"
        aria-live="polite"
        aria-label={t("tools.console")}
        className="overflow-y-auto px-4 py-3"
        style={{ height }}
        onClick={() => {
          if (!window.getSelection()?.toString()) field.current?.focus({ preventScroll: true });
        }}
      >
        {entries.length === 0 ? <p className="text-forest-200">{t("tools.consoleHint")}</p> : null}
        {entries.map((e, i) => (
          <div key={i} className="mb-2">
            <div className="whitespace-pre-wrap break-words text-white">
              <span className="select-none text-gold-400">&gt; </span>
              {e.command}
            </div>
            {e.text ? <pre className={`whitespace-pre-wrap break-words font-mono ${e.error ? "text-[#f4a39a]" : "text-forest-100"}`}>{e.text}</pre> : null}
            {e.grid ? <GridTable grid={e.grid} /> : null}
          </div>
        ))}
      </div>
      <label className="flex items-start gap-2 border-t border-white/10 px-4 py-2.5">
        <span className="select-none text-gold-400">&gt;</span>
        <span className="sr-only">{t("tools.input")}</span>
        <textarea
          ref={field}
          rows={Math.min(8, input.split("\n").length)}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder={t("tools.placeholder")}
          className="min-w-0 flex-1 resize-none bg-transparent text-white caret-gold-400 outline-none placeholder:text-forest-200/60"
        />
      </label>
    </div>
  );
}

const EVENT_STYLE: Record<string, string> = { message: "text-white", step: "text-gold-300", main: "text-forest-200", rule: "text-gold-300", job: "text-[#a9c9ff]", error: "text-[#f4a39a]" };

function Events({ model }: { model: CrmModel }) {
  const t = useTranslations("crm");
  if (!model.events.length) return <p className="text-forest-200">{t("tools.noEvents")}</p>;
  return (
    <ol>
      {model.events.map((e) => (
        <li key={e.n} className={`break-words ${EVENT_STYLE[e.kind]}`} style={{ paddingLeft: `${e.indent * 1.25}rem` }}>
          {e.text}
        </li>
      ))}
    </ol>
  );
}

function Block({ title, lines }: { title: string; lines: string[] }) {
  if (!lines.length) return null;
  return (
    <div className="mb-4">
      <h4 className="mb-1 text-gold-300">{title}</h4>
      <ul>
        {lines.map((l, i) => (
          <li key={i} className="break-words">
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Code({ model }: { model: CrmModel }) {
  const t = useTranslations("crm");
  const empty = !model.handlers.length && !model.rules.length && !model.plugins.length && !model.traces.length && !model.console.length;
  if (empty) return <p className="text-forest-200">{t("tools.noCode")}</p>;
  return (
    <>
      <Block title={t("tools.handlers")} lines={model.handlers} />
      <Block title={t("tools.rules")} lines={model.rules} />
      <Block title={t("tools.plugins")} lines={model.plugins} />
      <Block title={t("tools.steps")} lines={model.steps.map((s) => `${s.id}. ${s.text}`)} />
      {model.console.length ? (
        <div className="mb-4">
          <h4 className="mb-1 text-gold-300">{t("tools.browserConsole")}</h4>
          {model.console.map((l, i) => (
            <pre key={i} className={`whitespace-pre-wrap break-words ${l.level === "error" ? "text-[#f4a39a]" : ""}`}>
              {l.text}
            </pre>
          ))}
        </div>
      ) : null}
      {model.traces.length ? (
        <div>
          <h4 className="mb-1 text-gold-300">{t("tools.traces")}</h4>
          <ol className="space-y-1.5">
            {model.traces.map((x, i) => (
              <li key={i}>
                <span className={x.error ? "text-[#f4a39a]" : "text-forest-100"}>
                  {x.error ? "✗" : "✓"} {x.plugin} · {x.message} · {x.stage} · depth {x.depth}
                </span>
                {x.text || x.error ? <pre className="whitespace-pre-wrap break-words pl-5 text-forest-200">{[x.text, x.error].filter(Boolean).join("\n")}</pre> : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </>
  );
}

function Columns({ model }: { model: CrmModel }) {
  const t = useTranslations("crm");
  if (model.screen.kind === "home") return <p className="text-forest-200">{t("tools.noTable")}</p>;
  const { table, metadata } = model.screen;
  return (
    <>
      <p className="mb-1">
        <span className="text-gold-300">{table}</span> · Web API: {model.tables.find((x) => x.name === table)?.set}
      </p>
      <GridTable grid={metadata} />
    </>
  );
}
