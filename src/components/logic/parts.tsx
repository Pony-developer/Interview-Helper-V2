"use client";

import { Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, type ReactNode } from "react";
import type { Play } from "@/components/exercise/Workbook";
import { describeWorld, printExpr, tryParse, type Env, type ExprError, type FormulaVerdict, type LogicKind, type SectionOf } from "@/lib/logic";

export { Key, Mark, Numbered, str, tone } from "@/components/english/parts";

export type PlayProps<K extends LogicKind> = Play & { section: SectionOf<K> };

/** `**bold**` and `code` in exercise texts. */
export function Rich({ text }: { text: string }): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-bold text-forest-900">
        {part.slice(2, -2)}
      </strong>
    ) : part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={i} className="rounded bg-paper-2 px-1 py-0.5 font-mono text-[0.88em] text-forest-900 [overflow-wrap:anywhere]">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

export function CodeBlock({ children }: { children: string }) {
  return <pre className="my-3 overflow-x-auto rounded-2xl bg-forest-950 px-4 py-3 font-mono text-[0.82rem] leading-relaxed text-forest-50">{children}</pre>;
}

/** Why the answer is what it is: shown once an item is right, or with the key. */
export function Why({ text, ok, reveal }: { text?: string; ok: boolean | undefined; reveal: boolean }) {
  if (!text || ok === undefined || !(ok || reveal)) return null;
  return (
    <p className="mt-2 flex gap-2 rounded-xl bg-forest-50 px-3 py-2 text-sm leading-relaxed text-ink-muted ring-1 ring-forest-200">
      <Lightbulb aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
      <span className="min-w-0">
        <Rich text={text} />
      </span>
    </p>
  );
}

export function TruthValue({ value }: { value: boolean }) {
  const t = useTranslations("course.logic");
  return (
    <span className={`font-mono font-bold ${value ? "text-success" : "text-danger"}`} title={value ? t("true") : t("false")}>
      {value ? "T" : "F"}
    </span>
  );
}

export function envText(env: Env): string {
  return Object.entries(env)
    .map(([k, v]) => `${k} = ${v === true ? "T" : v === false ? "F" : v}`)
    .join(", ");
}

/** The message for a formula that can't be read. */
export function useExprMessage() {
  const t = useTranslations("course.logic");
  return (e: ExprError) => t(`errors.${e.code}`, { what: e.what });
}

export function VerdictNote({ verdict, max }: { verdict: FormulaVerdict; max?: number }) {
  const t = useTranslations("course.logic");
  const message = useExprMessage();
  if (verdict.ok) return null;
  const truth = (v: boolean) => (v ? t("true") : t("false"));
  return (
    <p className="mt-1.5 text-sm text-danger">
      {verdict.problem === "empty"
        ? t("verdict.empty")
        : verdict.problem === "error"
          ? message(verdict.error)
          : verdict.problem === "long"
            ? t("verdict.long", { used: verdict.used, max: max ?? 0 })
            : verdict.problem === "banned"
              ? t("verdict.banned", { op: verdict.op })
              : t("verdict.differs", {
                  where: verdict.problem === "differs" ? envText(verdict.env) : describeWorld(verdict.world),
                  yours: truth(verdict.yours),
                  key: truth(!verdict.yours),
                })}
    </p>
  );
}

const KEYS = ["¬", "∧", "∨", "→", "↔", "⊕"];
const QUANTIFIER_KEYS = ["∀x: ", "∃x: "];

/** A field for a formula: symbol buttons, and under it the formula as it was understood. */
export function FormulaInput({
  value,
  onChange,
  label,
  placeholder,
  quantifiers,
  disabled,
  tone: toneCls = "border-forest-600/40 bg-paper focus-within:border-forest-700",
  onEnter,
  quiet,
  trailing,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  quantifiers?: boolean;
  disabled?: boolean;
  tone?: string;
  onEnter?: () => void;
  /** No preview line under the field. */
  quiet?: boolean;
  trailing?: ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const t = useTranslations("course.logic");
  const message = useExprMessage();
  const { expr, error } = tryParse(value);

  function insert(symbol: string) {
    const el = ref.current;
    const [a, b] = [el?.selectionStart ?? value.length, el?.selectionEnd ?? value.length];
    const text = symbol === "¬" || symbol.endsWith(": ") ? symbol : ` ${symbol} `;
    onChange(value.slice(0, a) + text + value.slice(b));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(a + text.length, a + text.length);
    });
  }

  return (
    <div className="min-w-0 flex-1">
      <div className={`flex flex-wrap items-center gap-2 rounded-xl border-2 px-3 py-1.5 transition-colors ${toneCls}`}>
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onEnter) {
              e.preventDefault();
              onEnter();
            }
          }}
          aria-label={label}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="min-w-[12rem] flex-1 bg-transparent py-1 font-mono text-[0.95rem] text-ink outline-none placeholder:text-ink-soft/70"
        />
        {trailing}
        <span role="group" aria-label={t("symbols")} className="flex flex-wrap gap-1">
          {[...KEYS, ...(quantifiers ? QUANTIFIER_KEYS : [])].map((k) => (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => insert(k)}
              className="min-w-7 rounded-md bg-forest-100 px-1.5 py-0.5 pointer-coarse:min-h-10 pointer-coarse:min-w-10 font-mono text-sm font-semibold text-forest-800 hover:bg-forest-200 disabled:opacity-40"
            >
              {k.trim()}
            </button>
          ))}
        </span>
      </div>
      {quiet || !value.trim() ? null : (
        <p className={`mt-1 min-h-5 font-mono text-xs ${expr ? "text-ink-soft" : "text-warning"}`}>{expr ? printExpr(expr) : error ? message(error) : null}</p>
      )}
    </div>
  );
}

export const smallBtn =
  "inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1.5 text-sm font-semibold text-forest-800 transition hover:bg-forest-200 disabled:cursor-not-allowed disabled:opacity-40";
export const mainBtn =
  "inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-40";
