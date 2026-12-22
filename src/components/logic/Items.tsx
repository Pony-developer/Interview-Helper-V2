"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { CodeBlock, Key, Mark, Numbered, Rich, str, tone, Why, type PlayProps } from "./parts";

/** One or several right options; the explanation follows once the answer is right. */
export function Choice({ section, value, set, result, reveal, disabled }: PlayProps<"choice">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-8">
      {section.items.map((it, n) => {
        const multi = Array.isArray(it.answer);
        const right = [it.answer].flat();
        const chosen = Array.isArray(value[it.id]) ? (value[it.id] as number[]) : [];
        const ok = result(it.id);
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="leading-relaxed">
              <Rich text={it.prompt} />
              {multi ? <span className="ml-2 rounded-full bg-gold-100 px-2 py-0.5 text-xs font-semibold text-gold-800">{t("several")}</span> : null}
            </p>
            {it.code ? <CodeBlock>{it.code}</CodeBlock> : null}
            <div role={multi ? "group" : "radiogroup"} aria-label={t("item", { n: n + 1 })} className="mt-2.5 space-y-1.5">
              {it.options.map((o, i) => {
                const on = chosen.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    role={multi ? "checkbox" : "radio"}
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => {
                      const next = on ? chosen.filter((x) => x !== i) : multi ? [...chosen, i] : [i];
                      set(it.id, next.length ? next : null);
                    }}
                    className={`flex w-full items-start gap-3 rounded-xl border-2 px-3 py-1.5 text-left text-[0.95rem] leading-relaxed text-ink transition ${on ? (ok === undefined ? "border-forest-700 bg-forest-50" : tone(ok)) : "border-paper-3 bg-white hover:border-forest-600"} ${reveal && ok === false && right.includes(i) ? "ring-2 ring-gold-500" : ""}`}
                  >
                    <span aria-hidden className={`mt-1 flex h-[1.1rem] w-[1.1rem] shrink-0 items-center justify-center border-2 ${multi ? "rounded" : "rounded-full"} ${on ? "border-forest-700 bg-forest-700 text-white" : "border-forest-600/50"}`}>
                      {on ? <Check className="h-3 w-3" strokeWidth={4} /> : null}
                    </span>
                    <span className="min-w-0">
                      <Rich text={o} />
                    </span>
                  </button>
                );
              })}
            </div>
            {chosen.length ? (
              <p className="mt-1.5">
                <Mark ok={ok} />
              </p>
            ) : null}
            <Why text={it.why} ok={ok} reveal={reveal} />
          </Numbered>
        );
      })}
    </ol>
  );
}

/** A word, a number, or an estimate within a range. */
export function Answer({ section, value, set, result, reveal, disabled }: PlayProps<"answer">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-6">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="leading-relaxed">
              <Rich text={it.prompt} />
            </p>
            {it.code ? <CodeBlock>{it.code}</CodeBlock> : null}
            <p className="mt-2 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={str(value[it.id])}
                onChange={(e) => set(it.id, e.target.value)}
                aria-label={t("item", { n: n + 1 })}
                disabled={disabled}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className={`w-[min(100%,18rem)] rounded-xl border-2 px-3 py-1.5 font-mono text-[0.95rem] outline-none ${tone(ok)}`}
              />
              {it.unit ? <span className="text-sm text-ink-muted">{it.unit}</span> : null}
              <Mark ok={ok} />
              {reveal && ok === false ? <Key>{it.range ? `${it.range[0].toLocaleString("en")} – ${it.range[1].toLocaleString("en")}` : it.answers?.[0]}</Key> : null}
            </p>
            <Why text={it.why} ok={ok} reveal={reveal} />
          </Numbered>
        );
      })}
    </ol>
  );
}
