"use client";

/**
 * Forms for each kind of section of a logic exercise (src/lib/logic/spec.ts). Like the English ones, they edit
 * the raw input loosely; the whole exercise is validated by readLogicSpec in the editor.
 */
import type { ReactNode } from "react";
import { RULE_IDS, type LogicKind } from "@/lib/logic";
import { labelCls, LinesF, ListEditor, MatchF, NumberF, Row, SortF, TextF, type Draft, type FormProps } from "../english/section-forms";

/* eslint-disable @typescript-eslint/no-explicit-any -- drafts are edited field by field and validated as a whole */
const FORMULA_HELP = "Symbols: ! && || ^ -> <-> == < <= and, for quantifiers, all x: … and some x: …";
const RICH_HELP = "**bold** and `code` work.";

const Why = ({ it, put }: { it: Draft; put: (d: Draft) => void }) => <TextF label="Explanation (optional)" value={it.why} onChange={(why) => put({ ...it, why })} rows={2} hint="Shown once the item is right, or with the key." />;
const Prompt = ({ it, put, label = "Task" }: { it: Draft; put: (d: Draft) => void; label?: string }) => <TextF label={label} value={it.prompt} onChange={(prompt) => put({ ...it, prompt: prompt || undefined })} rows={2} hint={RICH_HELP} />;

function Check({ label, value, onChange }: { label: string; value: unknown; onChange: (v: true | undefined) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked || undefined)} /> {label}
    </label>
  );
}

/** "name: text" lines ⇄ an object. */
function PairsF({ label, value, onChange, hint, toValue, fromValue }: { label: string; value: Record<string, any> | undefined; onChange: (v: Record<string, any> | undefined) => void; hint?: string; toValue: (text: string) => unknown; fromValue: (v: any) => string }) {
  const lines = Object.entries(value ?? {}).map(([k, v]) => `${k}: ${fromValue(v)}`);
  // The field keeps what is typed: a line counts as soon as it has a name and a colon.
  return (
    <UncontrolledLines
      key={label}
      label={label}
      initial={lines.join("\n")}
      hint={hint}
      onText={(text) => {
        const pairs = text.split("\n").flatMap((l) => {
          // Names may contain a colon only inside brackets: "owns(x, y): x owns y".
          const m = /^\s*([^:]+?)\s*:\s*(.*)$/.exec(l);
          return m ? [[m[1], toValue(m[2].trim())] as const] : [];
        });
        onChange(pairs.length ? Object.fromEntries(pairs) : undefined);
      }}
    />
  );
}
function UncontrolledLines({ label, initial, onText, hint }: { label: string; initial: string; onText: (t: string) => void; hint?: string }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <textarea defaultValue={initial} rows={3} onChange={(e) => onText(e.target.value)} className="w-full resize-y rounded-xl border border-paper-3 bg-white px-3 py-2 font-mono text-[13px] outline-none focus:border-forest-600" />
      {hint ? <span className="mt-1 block text-xs text-ink-soft">{hint}</span> : null}
    </label>
  );
}

const range = (t: string): [number, number] | null => {
  const m = /\[?(-?\d+)\s*(?:…|\.\.+)\s*(-?\d+)\]?/.exec(t);
  return m ? [Number(m[1]), Number(m[2])] : null;
};
const NamesF = ({ it, put }: { it: Draft; put: (d: Draft) => void }) => (
  <PairsF
    label="What the names mean"
    value={it.names}
    onChange={(names) => put({ ...it, names })}
    hint="One per line, “admin: the user is an admin”. A number needs a range: “age: [0..120] years”."
    toValue={(t) => {
      const r = range(t);
      return r ? { range: r, means: t.replace(/\[?-?\d+\s*(?:…|\.\.+)\s*-?\d+\]?\s*/, "") } : t;
    }}
    fromValue={(v) => (typeof v === "string" ? v : `[${v.range[0]}..${v.range[1]}] ${v.means ?? ""}`)}
  />
);
const FactsF = ({ label, value, onChange }: { label: string; value: any; onChange: (v: any) => void }) => (
  <PairsF label={label} value={value} onChange={(v) => onChange(v ?? {})} hint="“admin: ann, bob” for a property, “reviews: ann>bob, bob>ann” for a relation." toValue={(t) => t.split(",").map((x) => x.trim()).filter(Boolean)} fromValue={(v: string[]) => v.join(", ")} />
);

function TruthTableF({ s, set }: FormProps) {
  return (
    <ListEditor label="Table" items={s.items} onChange={(items) => set({ items })} add={() => ({ columns: ["p && q"] })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} label="Text above the table (optional)" />
          <Row>
            <LinesF label="Columns to fill in" value={it.columns} onChange={(columns) => put({ ...it, columns: columns ?? [] })} hint={`One formula per line. ${FORMULA_HELP}`} />
            <LinesF label="Columns shown filled in (optional)" value={it.given} onChange={(given) => put({ ...it, given })} optional />
          </Row>
          <Check label="Ask whether the last column is a tautology, a contradiction or contingent" value={it.classify} onChange={(classify) => put({ ...it, classify })} />
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function FormulaF({ s, set }: FormProps) {
  return (
    <ListEditor label="Formula" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", answer: "" })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <NamesF it={it} put={put} />
          <Row>
            <TextF label="Key" mono value={it.answer} onChange={(answer) => put({ ...it, answer })} hint={`Any equivalent formula is right. ${FORMULA_HELP}`} />
            <TextF label="Formula to rewrite (optional)" mono value={it.start} onChange={(start) => put({ ...it, start })} hint="In the field at the start." />
          </Row>
          <Row>
            <NumberF label="Connectives allowed (optional)" value={it.max} onChange={(max) => put({ ...it, max })} optional />
            <LinesF label="Banned connectives (optional)" value={it.ban} onChange={(ban) => put({ ...it, ban })} optional hint="not, and, or, xor, imp, iff: one per line." />
          </Row>
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function AssignF({ s, set }: FormProps) {
  return (
    <ListEditor label="Puzzle" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", vars: { p: {}, q: {} }, rules: [{ f: "p && !q" }] })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <PairsF
            label="Values to choose"
            value={it.vars}
            onChange={(vars) => put({ ...it, vars: vars ?? {} })}
            hint="One per line, “rain: it rains”. A number: “x: [0..20]”."
            toValue={(t) => {
              const r = range(t);
              const label = t.replace(/\[?-?\d+\s*(?:…|\.\.+)\s*-?\d+\]?\s*/, "");
              return { ...(r ? { domain: r } : {}), ...(label ? { label } : {}) };
            }}
            fromValue={(v) => `${Array.isArray(v.domain) ? `[${v.domain[0]}..${v.domain[1]}] ` : ""}${v.label ?? ""}`}
          />
          <ListEditor label="Rule" items={it.rules} onChange={(rules) => put({ ...it, rules })} add={() => ({ f: "" })}>
            {(r: Draft, putRule) => (
              <Row>
                <TextF label="Formula" mono value={r.f} onChange={(f) => putRule({ ...r, f })} />
                <TextF label="Text shown instead (optional)" value={r.text} onChange={(text) => putRule({ ...r, text: text || undefined })} />
              </Row>
            )}
          </ListEditor>
          <TextF label="Words for true and false (optional)" value={(it.labels ?? []).join(" | ")} onChange={(v) => put({ ...it, labels: v.trim() ? v.split("|").map((x) => x.trim()) : undefined })} hint="For example: knight | knave" />
          <Check label="Show at once which rules hold" value={it.live} onChange={(live) => put({ ...it, live })} />
          <Check label="There must be exactly one solution (checked)" value={it.unique} onChange={(unique) => put({ ...it, unique })} />
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function ProofF({ s, set }: FormProps) {
  return (
    <ListEditor label="Proof" items={s.items} onChange={(items) => set({ items })} add={() => ({ premises: ["p -> q", "p"], goal: "q", solution: [{ f: "q", rule: "mp", refs: [1, 2] }] })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <NamesF it={it} put={put} />
          <Row>
            <LinesF label="Premises" value={it.premises} onChange={(premises) => put({ ...it, premises: premises ?? [] })} hint="One per line; they are lines 1, 2, 3…" />
            <TextF label="Conclusion" mono value={it.goal} onChange={(goal) => put({ ...it, goal })} hint={FORMULA_HELP} />
          </Row>
          <ListEditor label="Step" items={it.solution} onChange={(solution) => put({ ...it, solution })} add={() => ({ f: "", rule: "mp", refs: [] })}>
            {(x: Draft, putStep) => (
              <div className="grid gap-3 sm:grid-cols-3">
                <TextF label="Line" mono value={x.f} onChange={(f) => putStep({ ...x, f })} />
                <label className="block">
                  <span className={labelCls}>Rule</span>
                  <select value={x.rule} onChange={(e) => putStep({ ...x, rule: e.target.value })} className="w-full rounded-xl border border-paper-3 bg-white px-3 py-2 text-sm">
                    {RULE_IDS.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
                <TextF label="From lines" value={(x.refs ?? []).join(", ")} onChange={(v) => putStep({ ...x, refs: v.split(/[\s,]+/).filter(Boolean).map(Number) })} hint="Numbers with commas." />
              </div>
            )}
          </ListEditor>
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function WorldF({ s, set }: FormProps) {
  const text = { toValue: (t: string) => t, fromValue: (v: string) => v };
  return (
    <ListEditor label="World" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", objects: ["ann", "bob"], props: { admin: "is an admin" }, statements: [{ f: "all x: admin(x)", want: true }], solution: { admin: ["ann", "bob"] } })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <TextF label="Objects" value={(it.objects ?? []).join(", ")} onChange={(v) => put({ ...it, objects: v.split(",").map((x) => x.trim()) })} hint="Names with commas." />
          <Row>
            <PairsF label="Properties" value={it.props} onChange={(props) => put({ ...it, props })} hint="“admin: is an admin”" {...text} />
            <PairsF label="Relations" value={it.rels} onChange={(rels) => put({ ...it, rels })} hint="“reviews: x reviews y”" {...text} />
          </Row>
          <ListEditor label="Statement" items={it.statements} onChange={(statements) => put({ ...it, statements })} add={() => ({ f: "", want: true })}>
            {(x: Draft, putS) => (
              <>
                <Row>
                  <TextF label="Formula" mono value={x.f} onChange={(f) => putS({ ...x, f })} hint={FORMULA_HELP} />
                  <TextF label="In words (optional)" value={x.text} onChange={(v) => putS({ ...x, text: v || undefined })} />
                </Row>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!x.want} onChange={(e) => putS({ ...x, want: e.target.checked })} /> It must be true (otherwise false)
                </label>
              </>
            )}
          </ListEditor>
          <Row>
            <FactsF label="A world that works (the key)" value={it.solution} onChange={(solution) => put({ ...it, solution })} />
            <FactsF label="The world at the start" value={it.init} onChange={(init) => put({ ...it, init })} />
          </Row>
          <LinesF label="Names that can't be changed (optional)" value={it.locked} onChange={(locked) => put({ ...it, locked })} optional rows={2} />
          <Check label="Show at once which statements are as required" value={it.live} onChange={(live) => put({ ...it, live })} />
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function VennF({ s, set }: FormProps) {
  return (
    <ListEditor label="Diagram" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", sets: ["A", "B"], expr: "A && B" })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <Row>
            <LinesF label="Sets" value={it.sets} onChange={(sets) => put({ ...it, sets: sets ?? [] })} hint="Two or three names without spaces, one per line." />
            <TextF label="Regions to shade" mono value={it.expr} onChange={(expr) => put({ ...it, expr })} hint="A formula: && for the intersection, || for the union, ! for the complement." />
          </Row>
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function GridF({ s, set }: FormProps) {
  return (
    <div className="space-y-4">
      <TextF label="Story (optional)" value={s.story} onChange={(story) => set({ story })} rows={2} />
      <ListEditor label="Category" items={s.categories} min={2} onChange={(categories) => set({ categories })} add={() => ({ id: `c${(s.categories ?? []).length + 1}`, label: "", items: [] })}>
        {(c: Draft, put) => (
          <Row>
            <div className="space-y-3">
              <TextF label="Id" value={c.id} onChange={(id) => put({ ...c, id })} />
              <TextF label="Label" value={c.label} onChange={(label) => put({ ...c, label })} />
            </div>
            <LinesF label="Items" value={c.items} onChange={(items) => put({ ...c, items: items ?? [] })} rows={5} hint="One per line. The first category gives the rows, in order." />
          </Row>
        )}
      </ListEditor>
      <ListEditor label="Clue" items={s.clues} onChange={(clues) => set({ clues })} add={() => ({ text: "", rule: "" })}>
        {(c: Draft, put) => (
          <Row>
            <TextF label="Text" value={c.text} onChange={(text) => put({ ...c, text })} rows={2} />
            <TextF label="Rule for the solver" mono value={c.rule} onChange={(rule) => put({ ...c, rule })} hint="A = B, A != B, A < B (earlier row), A << B (just before), A ~ B (neighbours), #1 is the first row; join with & and |." />
          </Row>
        )}
      </ListEditor>
      <TextF label="Explanation (optional)" value={s.why} onChange={(why) => set({ why })} rows={3} />
    </div>
  );
}

function OrderF({ s, set }: FormProps) {
  return (
    <ListEditor label="List" items={s.items} onChange={(items) => set({ items })} add={() => ({ lines: ["", ""] })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} label="Text above (optional)" />
          <LinesF label="Lines in the right order" value={it.lines} onChange={(lines) => put({ ...it, lines: lines ?? [] })} rows={6} />
          <Row>
            <LinesF label="Lines that don't belong (optional)" value={it.extra} onChange={(extra) => put({ ...it, extra })} optional />
            <TextF
              label="Only these orders matter (optional)"
              value={(it.before ?? []).map((p: number[]) => p.join("<")).join(", ")}
              onChange={(v) => {
                const pairs = [...v.matchAll(/(\d+)\s*<\s*(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
                put({ ...it, before: pairs.length ? pairs : undefined });
              }}
              hint="“1<3, 2<3”: line 1 before 3 and 2 before 3; everything else is free."
            />
          </Row>
          <Check label="The lines are code" value={it.code} onChange={(code) => put({ ...it, code })} />
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function TableF({ s, set }: FormProps) {
  return (
    <div className="space-y-3">
      <TextF label="Code above the table (optional)" mono value={s.code} onChange={(code) => set({ code })} rows={5} />
      <TextF label="Columns" value={(s.columns ?? []).join(" | ")} onChange={(v) => set({ columns: v.split("|").map((x) => x.trim()) })} hint="Separated by |." />
      <LinesF
        label="Rows"
        value={(s.rows ?? []).map((r: string[]) => r.join(" ¦ "))}
        onChange={(v) => set({ rows: (v ?? []).map((l) => l.split("¦").map((x) => x.trim())) })}
        rows={7}
        hint="One row per line, cells separated by ¦. [[12|twelve]] is a cell to type, {{yes/*no}} one to choose."
      />
      <TextF label="Explanation (optional)" value={s.why} onChange={(why) => set({ why })} rows={2} />
    </div>
  );
}

function AnswerF({ s, set }: FormProps) {
  return (
    <ListEditor label="Question" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", answers: [""] })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <TextF label="Code (optional)" mono value={it.code} onChange={(code) => put({ ...it, code })} rows={3} />
          <Row>
            <LinesF label="Accepted answers" value={it.answers} onChange={(answers) => put({ ...it, answers })} optional hint="One per line. Leave empty for an estimate." />
            <div className="space-y-3">
              <TextF
                label="Or a range of numbers"
                value={it.range ? it.range.join(" .. ") : ""}
                onChange={(v) => {
                  const m = v.split("..").map((x) => Number(x));
                  put({ ...it, range: m.length === 2 && m.every(Number.isFinite) ? m : undefined });
                }}
                hint="For estimates: “80000 .. 100000”."
              />
              <TextF label="Unit (optional)" value={it.unit} onChange={(unit) => put({ ...it, unit })} />
            </div>
          </Row>
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function ChoiceF({ s, set }: FormProps) {
  return (
    <ListEditor label="Question" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", options: ["", ""], answer: 0 })}>
      {(it: Draft, put) => {
        const right = [it.answer].flat() as number[];
        const multi = Array.isArray(it.answer);
        return (
          <>
            <Prompt it={it} put={put} />
            <TextF label="Code (optional)" mono value={it.code} onChange={(code) => put({ ...it, code })} rows={3} />
            <LinesF label="Options" value={it.options} onChange={(options) => put({ ...it, options: options ?? [] })} rows={4} />
            <Check label="Several options are right" value={multi} onChange={(m) => put({ ...it, answer: m ? right : (right[0] ?? 0) })} />
            <div className="flex flex-wrap gap-2">
              {(it.options ?? []).map((o: string, i: number) => (
                <label key={i} className="flex max-w-full items-center gap-1.5 rounded-lg border border-paper-3 bg-white px-2 py-1 text-sm">
                  <input type={multi ? "checkbox" : "radio"} checked={right.includes(i)} onChange={() => put({ ...it, answer: multi ? (right.includes(i) ? right.filter((x) => x !== i) : [...right, i].sort()) : i })} />
                  <span className="truncate">{o || "…"}</span>
                </label>
              ))}
            </div>
            <Why it={it} put={put} />
          </>
        );
      }}
    </ListEditor>
  );
}

function BisectF({ s, set }: FormProps) {
  return (
    <ListEditor label="Search" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", total: 16, budget: 4, unit: "commit", good: "passes", bad: "fails" })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <Row>
            <NumberF label="Candidates" value={it.total} onChange={(total) => put({ ...it, total })} min={4} />
            <NumberF label="Tests allowed" value={it.budget} onChange={(budget) => put({ ...it, budget })} min={1} />
          </Row>
          <div className="grid gap-3 sm:grid-cols-3">
            <TextF label="One candidate is a…" value={it.unit} onChange={(unit) => put({ ...it, unit })} />
            <TextF label="Good result" value={it.good} onChange={(good) => put({ ...it, good })} />
            <TextF label="Bad result" value={it.bad} onChange={(bad) => put({ ...it, bad })} />
          </div>
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

function ProbeF({ s, set }: FormProps) {
  const numbers = (v: string) => v.split(/[\s,]+/).filter(Boolean).map(Number);
  return (
    <ListEditor label="Rule" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", vars: ["a", "b"], range: [0, 50], rule: "a < b", first: [1, 2], options: ["", ""], answer: 0, minNo: 1 })}>
      {(it: Draft, put) => (
        <>
          <Prompt it={it} put={put} />
          <Row>
            <TextF label="Numbers" value={(it.vars ?? []).join(", ")} onChange={(v) => put({ ...it, vars: v.split(",").map((x) => x.trim()).filter(Boolean) })} hint="Names with commas: a, b, c" />
            <TextF label="Hidden rule" mono value={it.rule} onChange={(rule) => put({ ...it, rule })} hint="For example: a < b && b < c" />
            <TextF label="An example that fits" value={(it.first ?? []).join(", ")} onChange={(v) => put({ ...it, first: numbers(v) })} />
            <TextF label="Allowed numbers" value={(it.range ?? []).join(" .. ")} onChange={(v) => put({ ...it, range: v.split("..").map(Number) })} hint="From .. to" />
          </Row>
          <LinesF label="Options" value={it.options} onChange={(options) => put({ ...it, options: options ?? [] })} rows={4} />
          <Row>
            <NumberF label="Right option (from 0)" value={it.answer} onChange={(answer) => put({ ...it, answer })} />
            <NumberF label="Tests that must fail first" value={it.minNo} onChange={(minNo) => put({ ...it, minNo })} optional />
          </Row>
          <Why it={it} put={put} />
        </>
      )}
    </ListEditor>
  );
}

export const LOGIC_FORMS: Record<LogicKind, (p: FormProps) => ReactNode> = {
  "truth-table": TruthTableF,
  formula: FormulaF,
  assign: AssignF,
  proof: ProofF,
  world: WorldF,
  venn: VennF,
  grid: GridF,
  order: OrderF,
  table: TableF,
  answer: AnswerF,
  choice: ChoiceF,
  sort: SortF,
  match: MatchF,
  bisect: BisectF,
  probe: ProbeF,
};
/* eslint-enable @typescript-eslint/no-explicit-any */
