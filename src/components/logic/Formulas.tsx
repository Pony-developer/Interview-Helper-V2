"use client";

import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { assignDomains, assignSolutions, evaluate, hasQuantifiers, judgeFormula, parseExpr, printExpr, readValues, type ItemOf } from "@/lib/logic";
import { envText, FormulaInput, Key, Mark, Numbered, Rich, str, tone, VerdictNote, Why, type PlayProps } from "./parts";

export function Legend({ names }: { names: Record<string, string | { means?: string; range: [number, number] }> }) {
  return (
    <dl className="mb-2.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
      {Object.entries(names).map(([n, d]) => (
        <div key={n} className="flex items-baseline gap-1.5">
          <dt>
            <code className="font-mono font-semibold text-forest-800">{n}</code>
          </dt>
          <dd>
            {typeof d === "string" ? d : d.means}
            {typeof d === "object" ? <span className="text-ink-soft"> {`(${d.range[0]}…${d.range[1]})`}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A condition to write or shorten. After a check a wrong one shows a case in which it differs from the key. */
export function Formula({ section, value, set, result, reveal, disabled }: PlayProps<"formula">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-7">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const v = typeof value[it.id] === "string" ? str(value[it.id]) : (it.start ?? "");
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="mb-2 leading-relaxed">
              <Rich text={it.prompt} />
            </p>
            {it.names ? <Legend names={it.names} /> : null}
            {it.max !== undefined || it.ban ? (
              <p className="mb-2 flex flex-wrap gap-2 text-xs font-semibold text-gold-800">
                {it.max !== undefined ? <span className="rounded-full bg-gold-100 px-2.5 py-0.5">{t("atMost", { max: it.max })}</span> : null}
                {it.ban ? <span className="rounded-full bg-gold-100 px-2.5 py-0.5">{t("without", { list: it.ban.map((b) => t(`ops.${b}`)).join(", ") })}</span> : null}
              </p>
            ) : null}
            <FormulaInput
              value={v}
              onChange={(x) => set(it.id, x)}
              label={t("formulaOf", { n: n + 1 })}
              placeholder={t("formulaPlaceholder")}
              quantifiers={hasQuantifiers(parseExpr(it.answer))}
              disabled={disabled}
              tone={tone(ok)}
              trailing={<Mark ok={ok} />}
            />
            {ok === false ? <VerdictNote verdict={judgeFormula(it, str(value[it.id]))} max={it.max} /> : null}
            {reveal && ok === false ? (
              <p className="mt-1.5">
                <Key>
                  <code className="font-mono">{printExpr(parseExpr(it.answer), "code")}</code>
                </Key>
              </p>
            ) : null}
            <Why text={it.why} ok={ok} reveal={reveal} />
          </Numbered>
        );
      })}
    </ol>
  );
}

/** Values chosen so that every rule holds: counterexamples, knights and knaves, distinguishing inputs. */
export function Assign({ section, value, set, result, reveal, disabled }: PlayProps<"assign">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-8">
      {section.items.map((it, n) => (
        <Numbered key={it.id} n={n + 1}>
          <AssignItem it={it} value={(value[it.id] ?? {}) as Record<string, unknown>} set={(v) => set(it.id, v)} ok={result(it.id)} reveal={reveal} disabled={disabled} />
          <span className="sr-only">{t("item", { n: n + 1 })}</span>
        </Numbered>
      ))}
    </ol>
  );
}

function AssignItem({ it, value, set, ok, reveal, disabled }: { it: ItemOf<"assign">; value: Record<string, unknown>; set: (v: unknown) => void; ok: boolean | undefined; reveal: boolean; disabled?: boolean }) {
  const t = useTranslations("course.logic");
  const labels = it.labels ?? [t("true"), t("false")];
  const env = readValues(it, value);
  const showKey = reveal && ok === false;
  return (
    <div>
      <p className="mb-3 leading-relaxed">
        <Rich text={it.prompt} />
      </p>
      <ul className="mb-4 space-y-1.5">
        {it.rules.map((r, i) => {
          const holds = it.live && env ? evaluate(parseExpr(r.f), env) === true : null;
          return (
            <li key={i} className={`flex items-start gap-2 rounded-lg px-3 py-1.5 text-[0.95rem] ${holds === null ? "bg-paper-2/70" : holds ? "bg-success-soft" : "bg-danger-soft"}`}>
              {holds === null ? null : holds ? <Check aria-label={t("holds")} className="mt-1 h-4 w-4 shrink-0 text-success" /> : <X aria-label={t("fails")} className="mt-1 h-4 w-4 shrink-0 text-danger" />}
              {r.text ? <span><Rich text={r.text} /></span> : <code className="font-mono text-sm text-forest-900">{printExpr(parseExpr(r.f), "code")}</code>}
            </li>
          );
        })}
      </ul>
      <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border-2 px-4 py-3 ${tone(ok)}`}>
        {Object.entries(assignDomains(it)).map(([name, d]) => {
          const label = it.vars[name].label;
          return (
            <div key={name} role={d === "bool" ? "radiogroup" : undefined} aria-label={label ?? name} className="flex items-center gap-2 text-ink">
              <span className="text-sm">
                <code className="font-mono font-bold text-forest-900">{name}</code>
                {label ? <span className="text-ink-muted"> · {label}</span> : null}
              </span>
              {d === "bool" ? (
                <span className="inline-flex overflow-hidden rounded-full ring-1 ring-forest-600/40">
                  {[true, false].map((b) => (
                    <button
                      key={String(b)}
                      type="button"
                      role="radio"
                      aria-checked={value[name] === b}
                      disabled={disabled}
                      onClick={() => set({ ...value, [name]: b })}
                      className={`px-3 py-1 text-sm font-semibold transition ${value[name] === b ? "bg-forest-700 text-white" : "bg-white text-forest-800 hover:bg-forest-50"}`}
                    >
                      {b ? labels[0] : labels[1]}
                    </button>
                  ))}
                </span>
              ) : (
                <input
                  type="number"
                  min={d[0]}
                  max={d[1]}
                  aria-label={label ?? name}
                  value={typeof value[name] === "number" ? (value[name] as number) : ""}
                  disabled={disabled}
                  placeholder={`${d[0]}…${d[1]}`}
                  onChange={(e) => set({ ...value, [name]: e.target.value === "" ? undefined : Number(e.target.value) })}
                  className="w-24 rounded-lg border border-forest-600/40 bg-white px-2 py-1 font-mono text-sm outline-none focus:border-forest-700"
                />
              )}
            </div>
          );
        })}
        <Mark ok={ok} />
      </div>
      {showKey ? (
        <p className="mt-2">
          <Key>
            {it.labels
              ? Object.entries(assignSolutions(it)[0])
                  .map(([k, v]) => `${k}: ${v === true ? labels[0] : v === false ? labels[1] : v}`)
                  .join(", ")
              : envText(assignSolutions(it)[0])}
          </Key>
        </p>
      ) : null}
      <Why text={it.why} ok={ok} reveal={reveal} />
    </div>
  );
}
