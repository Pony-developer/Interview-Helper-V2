"use client";

import { Check, Mic, Square, Volume2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { EnglishKind, FactCard, Gap, SectionOf } from "@/lib/english";
import { useListen, useSpeak } from "./speech";

/** What every playground gets from the exercise shell. */
export type PlayProps<K extends EnglishKind> = {
  section: SectionOf<K>;
  /** The learner's answers in this section, by item id. */
  value: Record<string, unknown>;
  set: (itemId: string, value: unknown) => void;
  /** The result of the last check for an item; undefined until checked or after the item changed. */
  result: (itemId: string) => boolean | undefined;
  /** Show the key next to wrong answers. */
  reveal: boolean;
  /** Nothing can change (interview or while checking). */
  disabled?: boolean;
};

export const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Tone of a field after a check. */
export function tone(ok: boolean | undefined) {
  return ok === undefined
    ? "border-forest-600/40 bg-paper focus-within:border-forest-700"
    : ok
      ? "border-success bg-success-soft text-success"
      : "border-danger bg-danger-soft text-danger";
}

export function Mark({ ok }: { ok: boolean | undefined }) {
  const t = useTranslations("course.english");
  if (ok === undefined) return null;
  return ok ? (
    <span className="inline-flex shrink-0 text-success" title={t("right")}>
      <Check aria-hidden className="h-4 w-4" />
      <span className="sr-only">{t("right")}</span>
    </span>
  ) : (
    <span className="inline-flex shrink-0 text-danger" title={t("wrong")}>
      <X aria-hidden className="h-4 w-4" />
      <span className="sr-only">{t("wrong")}</span>
    </span>
  );
}

/** The key, shown after a check next to a wrong answer. */
export function Key({ children }: { children: ReactNode }) {
  const t = useTranslations("course.english");
  return (
    <span className="ml-1 inline-flex items-baseline gap-1 rounded-md bg-gold-100 px-1.5 py-0.5 text-sm text-gold-800">
      <span className="text-xs font-semibold uppercase tracking-wide">{t("key")}</span>
      <span className="font-medium">{children}</span>
    </span>
  );
}

/** `**bold**` in exercise texts (key words, the word to use). */
export function rich(text: string): ReactNode {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-bold text-forest-900">{part}</strong> : part));
}

/** A gap in running text: as wide as its longest answer, with the hint in brackets after it. */
export function GapInput({
  gap,
  value,
  onChange,
  ok,
  reveal,
  label,
  disabled,
}: {
  gap: Gap;
  value: string;
  onChange: (v: string) => void;
  ok: boolean | undefined;
  reveal: boolean;
  label: string;
  disabled?: boolean;
}) {
  const width = Math.max(5, ...gap.answers.map((a) => a.length + 2), value.length + 1);
  if (gap.example)
    return (
      <span className="rounded border-b-2 border-dotted border-forest-600/40 px-1 font-semibold italic text-forest-700">
        {gap.answers[0]}
        {gap.hint ? <span className="font-normal not-italic text-ink-soft"> ({gap.hint})</span> : null}
      </span>
    );
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-label={label}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        style={{ width: `${Math.min(width, 32)}ch` }}
        className={`rounded-md border-b-2 px-1.5 py-0.5 font-medium outline-none transition-colors ${ok === undefined ? "text-ink" : ""} ${tone(ok)}`}
      />
      {gap.hint ? <span className="text-ink-soft">({gap.hint})</span> : null}
      {reveal && ok === false ? <Key>{gap.answers[0]}</Key> : null}
    </span>
  );
}

export function SpeakButton({ text, rate, label, compact }: { text: string; rate?: number; label?: string; compact?: boolean }) {
  const t = useTranslations("course.english");
  const { supported, speaking, speak, stop } = useSpeak();
  if (!supported) return null;
  const playing = speaking === text;
  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : speak(text, rate))}
      aria-label={label ?? t("listen")}
      title={label ?? t("listen")}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold transition-colors ${
        compact ? "p-1.5" : "px-3 py-1.5 text-sm"
      } ${playing ? "bg-forest-700 text-white" : "bg-forest-100 text-forest-800 hover:bg-forest-200"}`}
    >
      {playing ? <Square aria-hidden className="h-3.5 w-3.5" /> : <Volume2 aria-hidden className="h-4 w-4" />}
      {compact ? null : <span>{label ?? t("listen")}</span>}
    </button>
  );
}

/** Dictates an answer instead of typing it, where the browser can recognise speech. */
export function MicButton({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
  const t = useTranslations("course.english");
  const { supported, listening, listen, stop } = useListen();
  if (!supported) return null;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => (listening ? stop() : listen(onText))}
      aria-label={listening ? t("stopSpeaking") : t("speak")}
      title={listening ? t("stopSpeaking") : t("speak")}
      className={`inline-flex shrink-0 items-center justify-center rounded-full p-2 transition-colors disabled:opacity-40 ${
        listening ? "animate-pulse bg-danger text-white" : "bg-forest-100 text-forest-800 hover:bg-forest-200"
      }`}
    >
      <Mic aria-hidden className="h-4 w-4" />
    </button>
  );
}

/** A one-line answer with a microphone, the mark and the key. */
export function AnswerLine({
  value,
  onChange,
  ok,
  reveal,
  answer,
  label,
  placeholder,
  disabled,
  speech = true,
}: {
  value: string;
  onChange: (v: string) => void;
  ok: boolean | undefined;
  reveal: boolean;
  answer: string;
  label: string;
  placeholder?: string;
  disabled?: boolean;
  speech?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div className={`flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 transition-colors ${tone(ok)}`}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent py-1 text-ink outline-none placeholder:text-ink-soft/70"
        />
        <Mark ok={ok} />
        {speech ? <MicButton onText={onChange} disabled={disabled} /> : null}
      </div>
      {reveal && ok === false ? <Key>{answer}</Key> : null}
    </div>
  );
}

export function FactCardView({ card }: { card: FactCard }) {
  return (
    <figure className="overflow-hidden rounded-2xl bg-forest-50 ring-1 ring-forest-200">
      {card.title ? <figcaption className="bg-forest-800 px-4 py-2 text-sm font-bold text-white">{card.title}</figcaption> : null}
      {card.rows ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            {card.columns ? (
              <thead>
                <tr>
                  {card.columns.map((c, i) => (
                    <th key={i} className="border-b border-forest-200 px-4 py-2 text-left font-semibold text-forest-800">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {card.rows.map((row, r) => (
                <tr key={r} className="odd:bg-white/60">
                  {row.map((cell, c) => (
                    <td key={c} className="px-4 py-1.5 text-ink">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {card.bullets ? (
        <ul className="list-disc space-y-1 px-8 py-3 text-sm text-ink">
          {card.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      ) : null}
    </figure>
  );
}

/** A numbered item of a list exercise. */
export function Numbered({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex items-baseline gap-3">
      <span aria-hidden className="w-6 shrink-0 text-right font-mono text-sm font-bold text-forest-700">
        {n}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}
