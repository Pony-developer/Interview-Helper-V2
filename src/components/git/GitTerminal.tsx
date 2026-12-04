"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { TranscriptEntry } from "@/lib/git-sim";

/** A terminal for the Git simulator: transcript, prompt, ↑/↓ history. The parent runs the commands. */
export function GitTerminal({
  entries,
  onRun,
  prompt,
  disabled = false,
  height = "26rem",
  autoFocus = false,
}: {
  entries: TranscriptEntry[];
  onRun: (line: string) => void;
  prompt: string;
  disabled?: boolean;
  height?: string;
  autoFocus?: boolean;
}) {
  const t = useTranslations("git");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [entries]);

  useEffect(() => {
    if (autoFocus) field.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  function submit() {
    const line = input.trim();
    if (!line || disabled) return;
    setHistory((h) => (h[h.length - 1] === line ? h : [...h, line]));
    setCursor(null);
    setInput("");
    onRun(line);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp") {
      if (!history.length) return;
      e.preventDefault();
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      if (cursor === null) return;
      e.preventDefault();
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(null);
        setInput("");
      } else {
        setCursor(next);
        setInput(history[next]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      onRun("clear");
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-forest-950 font-mono text-[0.82rem] leading-relaxed text-forest-50 ring-1 ring-forest-800">
      <div
        ref={scroller}
        className="flex-1 overflow-y-auto px-4 py-3"
        style={{ height }}
        onClick={() => {
          if (!window.getSelection()?.toString()) field.current?.focus({ preventScroll: true });
        }}
        role="log"
        aria-live="polite"
        aria-label={t("terminalLog")}
      >
        {entries.length === 0 ? <p className="text-forest-200">{t("terminalHint")}</p> : null}
        {entries.map((e, k) => (
          <div key={k} className="mb-1.5">
            <div className="whitespace-pre-wrap break-words">
              <span className="select-none text-gold-400">{e.prompt ?? prompt}$ </span>
              <span className="text-white">{e.command}</span>
            </div>
            {e.output ? (
              <pre className={`whitespace-pre-wrap break-words font-mono ${e.error ? "text-[#f4a39a]" : "text-forest-100"}`}>{e.output}</pre>
            ) : null}
          </div>
        ))}
      </div>
      <label className="flex items-center gap-2 border-t border-white/10 px-4 py-2.5">
        <span className="select-none whitespace-nowrap text-gold-400">{prompt}$</span>
        <span className="sr-only">{t("commandInput")}</span>
        <input
          ref={field}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder={t("placeholder")}
          className="min-w-0 flex-1 bg-transparent text-white caret-gold-400 outline-none placeholder:text-forest-200/60 disabled:opacity-50"
        />
      </label>
    </div>
  );
}
