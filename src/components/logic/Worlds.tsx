"use client";

import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { describeWorld, holds, makeWorld, parseExpr, printExpr, vennRegions, worldOf, type Facts, type World } from "@/lib/logic";
import { Key, Mark, Numbered, Rich, tone, TruthValue, Why, type PlayProps } from "./parts";

export function factsOf(w: World): Facts {
  return {
    ...Object.fromEntries(Object.entries(w.props).map(([p, v]) => [p, w.objects.filter((_, i) => v[i])])),
    ...Object.fromEntries(Object.entries(w.rels).map(([r, m]) => [r, w.objects.flatMap((a, i) => w.objects.filter((_, j) => m[i][j]).map((b) => `${a}>${b}`))])),
  };
}

/** Tables of a world: who has each property, and who stands in each relation to whom. Click to change a fact. */
export function WorldEditor({ world, labels = {}, locked = [], onChange, disabled }: { world: World; labels?: Record<string, string>; locked?: string[]; onChange: (facts: Facts) => void; disabled?: boolean }) {
  const t = useTranslations("course.logic");
  const facts = factsOf(world);
  const toggle = (name: string, key: string) => onChange({ ...facts, [name]: facts[name].includes(key) ? facts[name].filter((x) => x !== key) : [...facts[name], key] });
  const cell = (name: string, key: string, on: boolean, label: string) => (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      disabled={disabled || locked.includes(name)}
      onClick={() => toggle(name, key)}
      className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border-2 transition disabled:cursor-not-allowed ${on ? "border-forest-700 bg-forest-700 text-white" : "border-forest-600/30 bg-white text-transparent hover:border-forest-700"} ${locked.includes(name) ? "opacity-60" : ""}`}
    >
      <Check aria-hidden className="h-4 w-4" />
    </button>
  );
  const props = Object.keys(world.props);
  const head = "px-3 py-1.5 text-center font-mono text-sm font-semibold text-forest-900";
  return (
    <div className="flex flex-wrap gap-x-10 gap-y-5">
      {props.length ? (
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th />
                {props.map((p) => (
                  <th key={p} scope="col" className={head} title={labels[p]}>
                    {p}
                    {locked.includes(p) ? <span className="block text-[0.65rem] font-normal text-ink-soft">{t("world.fixed")}</span> : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {world.objects.map((o, i) => (
                <tr key={o}>
                  <th scope="row" className="py-1 pr-2 text-right font-mono text-sm font-semibold text-ink">
                    {o}
                  </th>
                  {props.map((p) => (
                    <td key={p} className="px-2 py-1">
                      {cell(p, o, world.props[p][i], `${p}(${o})`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {Object.keys(world.rels).map((r) => (
        <div key={r} className="overflow-x-auto">
          <p className="mb-1 text-sm text-ink-muted">
            <code className="font-mono font-semibold text-forest-900">{r}(x, y)</code>
            {labels[r] ? ` · ${labels[r]}` : ""} {locked.includes(r) ? `(${t("world.fixed")})` : ""}
          </p>
          <table>
            <thead>
              <tr>
                <th className="pr-2 text-right font-mono text-xs font-normal text-ink-soft">x ↓ y →</th>
                {world.objects.map((o) => (
                  <th key={o} scope="col" className={head}>
                    {o}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {world.objects.map((a, i) => (
                <tr key={a}>
                  <th scope="row" className="py-1 pr-2 text-right font-mono text-sm font-semibold text-ink">
                    {a}
                  </th>
                  {world.objects.map((b, j) => (
                    <td key={b} className="px-2 py-1">
                      {cell(r, `${a}>${b}`, world.rels[r][i][j], `${r}(${a}, ${b})`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

/** A small world to change until statements about it are true or false, as required. */
export function WorldBoard({ section, value, set, result, reveal, disabled }: PlayProps<"world">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-10">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const w = worldOf(it, value[it.id]);
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="mb-3 leading-relaxed">
              <Rich text={it.prompt} />
            </p>
            <ul className="mb-4 space-y-1.5">
              {it.statements.map((s, i) => {
                const e = parseExpr(s.f);
                const good = it.live ? holds(e, w) === s.want : null;
                return (
                  <li key={i} className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-1.5 ${good === null ? "bg-paper-2/70" : good ? "bg-success-soft" : "bg-danger-soft"}`}>
                    {good === null ? null : good ? <Check aria-label={t("holds")} className="h-4 w-4 shrink-0 text-success" /> : <X aria-label={t("fails")} className="h-4 w-4 shrink-0 text-danger" />}
                    <span className="min-w-0 flex-1">
                      {s.text ? <span className="block text-[0.95rem]"><Rich text={s.text} /></span> : null}
                      <code className="font-mono text-sm text-forest-900">{printExpr(e)}</code>
                    </span>
                    <span className="text-xs text-ink-muted">
                      {t("world.mustBe")} <TruthValue value={s.want} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className={`rounded-2xl border-2 p-4 ${tone(ok)}`}>
              <WorldEditor world={w} labels={{ ...it.props, ...it.rels }} locked={it.locked} onChange={(f) => set(it.id, f)} disabled={disabled} />
              <Mark ok={ok} />
            </div>
            {reveal && ok === false ? (
              <p className="mt-2">
                <Key>{describeWorld(makeWorld(it.objects, Object.keys(it.props ?? {}), Object.keys(it.rels ?? {}), it.solution))}</Key>
              </p>
            ) : null}
            <Why text={it.why} ok={ok} reveal={reveal} />
          </Numbered>
        );
      })}
    </ol>
  );
}

const CIRCLES = {
  2: [{ x: 125, y: 110 }, { x: 215, y: 110 }],
  3: [{ x: 130, y: 98 }, { x: 210, y: 98 }, { x: 170, y: 166 }],
} as const;
const LABELS = { 2: [[78, 28], [262, 28]], 3: [[72, 24], [268, 24], [170, 262]] } as const;

/** A Venn diagram of two or three sets; `shaded` holds region numbers (bit i: inside set i). */
export function VennDiagram({ sets, shaded, onToggle, wrong = [], disabled }: { sets: string[]; shaded: number[]; onToggle?: (region: number) => void; wrong?: number[]; disabled?: boolean }) {
  const t = useTranslations("course.logic");
  const uid = useId().replace(/\W/g, "");
  const n = sets.length as 2 | 3;
  const circles = CIRCLES[n];
  const [w, h, r] = [340, n === 3 ? 270 : 220, n === 3 ? 72 : 78];
  const nameOf = (region: number) => {
    const inside = sets.filter((_, i) => (region >> i) & 1);
    return inside.length ? (inside.length === n ? inside.join(" ∩ ") : t("venn.only", { sets: inside.join(" ∩ ") })) : t("venn.outside");
  };
  const all = Array.from({ length: 2 ** n }, (_, i) => i);
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={`${sets.join(", ")}: ${shaded.map(nameOf).join("; ") || t("venn.empty")}`}
        className={`w-full max-w-[22rem] rounded-2xl bg-white ring-1 ring-paper-3 ${onToggle && !disabled ? "cursor-pointer" : ""}`}
        onClick={(e) => {
          if (!onToggle || disabled) return;
          const box = e.currentTarget.getBoundingClientRect();
          const [x, y] = [((e.clientX - box.left) / box.width) * w, ((e.clientY - box.top) / box.height) * h];
          onToggle(circles.reduce((acc, c, i) => acc | ((x - c.x) ** 2 + (y - c.y) ** 2 <= r * r ? 1 << i : 0), 0));
        }}
      >
        <defs>
          {circles.map((c, i) => (
            <clipPath key={i} id={`${uid}c${i}`}>
              <circle cx={c.x} cy={c.y} r={r} />
            </clipPath>
          ))}
          {all.map((region) => (
            <mask key={region} id={`${uid}m${region}`}>
              <rect width={w} height={h} fill="white" />
              {circles.map((c, i) => ((region >> i) & 1 ? null : <circle key={i} cx={c.x} cy={c.y} r={r} fill="black" />))}
            </mask>
          ))}
        </defs>
        {all
          .filter((region) => shaded.includes(region) || wrong.includes(region))
          .map((region) => {
            const fill = wrong.includes(region) ? "var(--color-danger)" : "var(--color-gold-400)";
            // Inside the sets of the region (nested clips), outside the others (the mask).
            return circles.reduce(
              (inner, _, i) => ((region >> i) & 1 ? <g clipPath={`url(#${uid}c${i})`}>{inner}</g> : inner),
              <g key={region}>
                <rect width={w} height={h} fill={fill} fillOpacity={wrong.includes(region) ? 0.35 : 0.75} mask={`url(#${uid}m${region})`} />
              </g>,
            );
          })
          .map((node, i) => (
            <g key={i}>{node}</g>
          ))}
        {circles.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={r} fill="none" stroke="var(--color-forest-700)" strokeWidth={2.5} />
        ))}
        {sets.map((s, i) => (
          <text key={s} x={LABELS[n][i][0]} y={LABELS[n][i][1]} textAnchor="middle" className="fill-forest-900 text-[14px] font-bold">
            {s}
          </text>
        ))}
      </svg>
      {onToggle ? (
        <ul className="flex flex-1 flex-wrap gap-1.5" aria-label={t("venn.regions")}>
          {all
            .slice(1)
            .concat(0)
            .map((region) => (
              <li key={region}>
                <button
                  type="button"
                  aria-pressed={shaded.includes(region)}
                  disabled={disabled}
                  onClick={() => onToggle(region)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition ${shaded.includes(region) ? "bg-gold-300 text-forest-950 ring-gold-600" : "bg-white text-ink-muted ring-paper-3 hover:ring-forest-600"}`}
                >
                  {nameOf(region)}
                </button>
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}

export function Venn({ section, value, set, result, reveal, disabled }: PlayProps<"venn">) {
  return (
    <ol className="space-y-8">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const shaded = Array.isArray(value[it.id]) ? (value[it.id] as number[]) : [];
        const right = vennRegions(it.sets, it.expr);
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="mb-3 flex items-center gap-2 leading-relaxed">
              <span>
                <Rich text={it.prompt} />
              </span>
              <Mark ok={ok} />
            </p>
            <VennDiagram
              sets={it.labels ?? it.sets}
              shaded={shaded}
              disabled={disabled}
              wrong={reveal && ok === false ? [...shaded.filter((r) => !right.includes(r)), ...right.filter((r) => !shaded.includes(r))] : []}
              onToggle={(r) => {
                const next = shaded.includes(r) ? shaded.filter((x) => x !== r) : [...shaded, r];
                set(it.id, next.length ? next : null);
              }}
            />
            {reveal && ok === false ? (
              <p className="mt-2">
                <Key>
                  <code className="font-mono">{printExpr(parseExpr(it.expr))}</code>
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
