"use client";

/**
 * Forms for each kind of section of an English exercise (src/lib/english/spec.ts). They edit the raw input
 * shape loosely (`Draft`), so unknown fields (item ids, for instance) survive a round trip; the whole exercise
 * is validated by readEnglishSpec in EnglishExerciseEditor.
 */
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { parseGaps, type EnglishKind } from "@/lib/english";
import { btn, inputCls, monoCls } from "../fields";

/* eslint-disable @typescript-eslint/no-explicit-any -- drafts are edited field by field and validated as a whole */
export type Draft = Record<string, any>;
export type FormProps = { s: Draft; set: (patch: Draft) => void };

// ── Primitives ──────────────────────────────────────────────────────────────

export const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-muted";

export function TextF({
  label,
  value,
  onChange,
  rows,
  mono,
  placeholder,
  hint,
  className = "",
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  rows?: number;
  mono?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const cls = `${mono ? monoCls : inputCls} ${rows ? "resize-y" : ""}`;
  return (
    <div className={className}>
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      {rows ? (
        <textarea id={id} rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cls} />
      ) : (
        <input id={id} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cls} />
      )}
      {hint ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

/** A list of strings, one per line. Empty lines are dropped. */
export function LinesF({ label, value, onChange, rows = 3, hint, optional }: { label: string; value: string[] | undefined; onChange: (v: string[] | undefined) => void; rows?: number; hint?: ReactNode; optional?: boolean }) {
  return (
    <TextF
      label={label}
      rows={rows}
      value={(value ?? []).join("\n")}
      onChange={(v) => {
        // Lines stay as typed; blank ones are dropped when the exercise is saved (cleanDraft).
        const lines = v.split("\n");
        onChange(optional && lines.every((l) => !l.trim()) ? undefined : lines);
      }}
      hint={hint ?? "One per line."}
    />
  );
}

export function NumberF({ label, value, onChange, min = 0, optional }: { label: string; value: number | undefined; onChange: (v: number | undefined) => void; min?: number; optional?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" && optional ? undefined : Number(e.target.value))}
        className={inputCls}
      />
    </div>
  );
}

/** Instructions: English, plus an optional Ukrainian version (then both are stored). */
export function InstructionsF({ label, value, onChange }: { label: string; value: unknown; onChange: (v: unknown) => void }) {
  const en = typeof value === "string" ? value : ((value as { en?: string })?.en ?? "");
  const uk = typeof value === "string" ? "" : ((value as { uk?: string })?.uk ?? "");
  const write = (e: string, u: string) => onChange(u.trim() ? { en: e, uk: u } : e);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextF label={`${label} (English)`} value={en} onChange={(v) => write(v, uk)} rows={2} />
      <TextF label={`${label} (Ukrainian, optional)`} value={uk} onChange={(v) => write(en, v)} rows={2} hint="Left empty, learners see the English text in both languages." />
    </div>
  );
}

/** A repeatable list of items (objects) with add, move and remove. */
export function ListEditor({
  label,
  items,
  onChange,
  add,
  children,
  min = 1,
}: {
  label: string;
  items: Draft[] | undefined;
  onChange: (v: Draft[]) => void;
  add: () => Draft;
  children: (item: Draft, set: (next: Draft) => void, index: number) => ReactNode;
  min?: number;
}) {
  const list = items ?? [];
  const move = (i: number, dir: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {list.map((item, i) => (
        <div key={i} className="rounded-xl border border-paper-3 bg-paper/50 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-forest-700">
              {label} {i + 1}
            </span>
            <span className="flex items-center gap-1">
              <button type="button" aria-label={`Move ${label} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} className={`${btn.ghost} px-2 py-1`}>
                <ArrowUp aria-hidden className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label={`Move ${label} ${i + 1} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)} className={`${btn.ghost} px-2 py-1`}>
                <ArrowDown aria-hidden className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${label} ${i + 1}`}
                disabled={list.length <= min}
                onClick={() => onChange(list.filter((_, j) => j !== i))}
                className={`${btn.ghost} px-2 py-1 text-danger`}
              >
                <Trash2 aria-hidden className="h-3.5 w-3.5" />
              </button>
            </span>
          </div>
          <div className="space-y-3">{children(item, (next) => onChange(list.map((x, j) => (j === i ? next : x))), i)}</div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, add()])} className={`${btn.secondary} py-1.5`}>
        <Plus aria-hidden className="h-4 w-4" /> Add {label.toLowerCase()}
      </button>
    </div>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

// ── Gap texts ───────────────────────────────────────────────────────────────

const GAP_HELP = {
  typed: "Gaps: [[answer|other answer::hint]] — the hint is shown in brackets after the gap. [[=answer]] is a worked example.",
  pick: "Gaps: [[wrong/*right/wrong]] — the options, the right one marked with *. [[=text]] is a worked example.",
};

function GapTextF({ s, set, pick }: FormProps & { pick: boolean }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const { segments, errors } = parseGaps(s.text ?? "", pick);
  const gaps = segments.filter((x) => x.type === "gap" && !x.gap.example).length;

  function wrap() {
    const el = ref.current;
    if (!el) return;
    const text: string = s.text ?? "";
    const [a, b] = [el.selectionStart, el.selectionEnd];
    const inner = text.slice(a, b) || (pick ? "*right/wrong" : "answer");
    set({ text: `${text.slice(0, a)}[[${inner}]]${text.slice(b)}` });
    requestAnimationFrame(() => el.focus());
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${id}-layout`} className={labelCls}>
            Layout
          </label>
          <select id={`${id}-layout`} value={s.layout ?? "text"} onChange={(e) => set({ layout: e.target.value === "text" ? undefined : e.target.value })} className={inputCls}>
            <option value="text">Running text</option>
            <option value="lines">Numbered lines</option>
            <option value="letter">Letter</option>
            <option value="dialogue">Dialogue (Name: line)</option>
          </select>
        </div>
        <button type="button" onClick={wrap} className={`${btn.secondary} py-1.5`}>
          Make the selection a gap
        </button>
        <span className={`ml-auto text-xs ${errors.length || !gaps ? "text-danger" : "text-ink-soft"}`}>
          {errors.length ? errors[0] : `${gaps} graded gap${gaps === 1 ? "" : "s"}`}
        </span>
      </div>
      <div>
        <label htmlFor={`${id}-text`} className={labelCls}>
          Text
        </label>
        <textarea id={`${id}-text`} ref={ref} rows={8} value={s.text ?? ""} onChange={(e) => set({ text: e.target.value })} className={`${monoCls} resize-y`} />
        <p className="mt-1 text-xs text-ink-soft">{pick ? GAP_HELP.pick : GAP_HELP.typed} New lines start new lines; an empty line starts a paragraph. **bold** works.</p>
      </div>
    </div>
  );
}

function WordBankF({ s, set }: FormProps) {
  return (
    <div className="space-y-3">
      <GapTextF s={s} set={set} pick={false} />
      <Row>
        <LinesF label="Extra words (distractors)" value={s.extra} onChange={(v) => set({ extra: v })} optional rows={2} hint="One per line. The bank also holds the first answer of every gap." />
        <label className="flex items-center gap-2 self-center text-sm">
          <input type="checkbox" checked={!!s.reuse} onChange={(e) => set({ reuse: e.target.checked || undefined })} />
          A word can be used in more than one gap (for/since)
        </label>
      </Row>
    </div>
  );
}

function TableF({ s, set }: FormProps) {
  const columns: string[] = s.columns ?? [];
  const rows: string[][] = s.rows ?? [];
  const setCell = (r: number, c: number, v: string) => set({ rows: rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) });
  const setColumns = (next: string[]) => set({ columns: next, rows: rows.map((row) => next.map((_, j) => row[j] ?? "")) });
  return (
    <div className="space-y-3">
      <LinesF label="Columns" value={columns} onChange={(v) => setColumns(v ?? [])} rows={3} hint="One column heading per line." />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {columns.map((c, j) => (
                <th key={j} className="px-1 pb-1 text-left text-xs font-semibold text-ink-muted">
                  {c}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {columns.map((_, c) => (
                  <td key={c} className="p-1">
                    <input aria-label={`Row ${r + 1}, ${columns[c]}`} value={row[c] ?? ""} onChange={(e) => setCell(r, c, e.target.value)} className={`${monoCls} py-1.5`} />
                  </td>
                ))}
                <td className="p-1">
                  <button type="button" aria-label={`Remove row ${r + 1}`} disabled={rows.length <= 1} onClick={() => set({ rows: rows.filter((_, i) => i !== r) })} className={`${btn.ghost} px-2 py-1 text-danger`}>
                    <Trash2 aria-hidden className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => set({ rows: [...rows, columns.map(() => "")] })} className={`${btn.secondary} py-1.5`}>
          <Plus aria-hidden className="h-4 w-4" /> Add row
        </button>
        <p className="text-xs text-ink-soft">{GAP_HELP.typed} Plain text is shown as given.</p>
      </div>
    </div>
  );
}

// ── Item lists ──────────────────────────────────────────────────────────────

function MultipleChoiceF({ s, set }: FormProps) {
  return (
    <ListEditor label="Question" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", options: ["", "", ""], answer: 0 })}>
      {(it: Draft, put) => (
        <>
          <TextF label="Prompt" value={it.prompt} onChange={(prompt) => put({ ...it, prompt })} hint="Write ___ where the answer goes; the chosen option is shown there." />
          <Row>
            <LinesF label="Options" value={it.options} onChange={(options) => put({ ...it, options: options ?? [] })} rows={3} />
            <div>
              <span className={labelCls}>Right option</span>
              <div className="flex flex-wrap gap-2">
                {(it.options ?? []).map((o: string, i: number) => (
                  <label key={i} className="flex items-center gap-1.5 rounded-lg border border-paper-3 bg-white px-2 py-1 text-sm">
                    <input type="radio" checked={it.answer === i} onChange={() => put({ ...it, answer: i })} />
                    {"ABCDE"[i]} {o || "…"}
                  </label>
                ))}
              </div>
            </div>
          </Row>
        </>
      )}
    </ListEditor>
  );
}

export function SortF({ s, set }: FormProps) {
  const groups: Draft[] = s.groups ?? [];
  return (
    <div className="space-y-4">
      <ListEditor label="Group" items={groups} min={2} onChange={(next) => set({ groups: next })} add={() => ({ id: `g${groups.length + 1}`, label: "" })}>
        {(g: Draft, put) => (
          <Row>
            <TextF label="Id" value={g.id} onChange={(id) => put({ ...g, id })} hint="Letters, digits and dashes." />
            <TextF label="Label" value={g.label} onChange={(label) => put({ ...g, label })} />
          </Row>
        )}
      </ListEditor>
      <ListEditor label="Word" items={s.items} onChange={(items) => set({ items })} add={() => ({ text: "", group: groups[0]?.id ?? "" })}>
        {(it: Draft, put) => (
          <div className="grid gap-3 sm:grid-cols-3">
            <TextF label="Word" value={it.text} onChange={(text) => put({ ...it, text })} />
            <div>
              <span className={labelCls}>Group</span>
              <select aria-label="Group" value={it.group} onChange={(e) => put({ ...it, group: e.target.value })} className={inputCls}>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label || g.id}
                  </option>
                ))}
              </select>
            </div>
            <TextF
              label="Form to write (optional)"
              value={(it.form ?? []).join(" | ")}
              onChange={(v) => put({ ...it, form: v.trim() ? v.split("|").map((x) => x.trim()) : undefined })}
              hint="Alternatives separated by |."
            />
          </div>
        )}
      </ListEditor>
    </div>
  );
}

function PromptsF({ s, set }: FormProps) {
  const card: Draft | undefined = s.card;
  const setCard = (patch: Draft | undefined) => set({ card: patch === undefined ? undefined : { ...card, ...patch } });
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={!!card} onChange={(e) => setCard(e.target.checked ? { title: "" } : undefined)} />
        Show a card of facts (a table or a list) to talk about
      </label>
      {card ? (
        <div className="space-y-3 rounded-xl border border-forest-200 bg-forest-50 p-3">
          <TextF label="Card title" value={card.title} onChange={(title) => setCard({ title: title || undefined })} />
          <Row>
            <TextF label="Table columns" value={(card.columns ?? []).join(" | ")} onChange={(v) => setCard({ columns: v.trim() ? v.split("|").map((x) => x.trim()) : undefined })} hint="Separated by |." />
            <TextF
              label="Table rows"
              rows={4}
              mono
              value={(card.rows ?? []).map((r: string[]) => r.join(" | ")).join("\n")}
              onChange={(v) => setCard({ rows: v.trim() ? v.split("\n").map((l) => l.split("|").map((x) => x.trim())) : undefined })}
              hint="One row per line, cells separated by |."
            />
          </Row>
          <LinesF label="Or a list" value={card.bullets} onChange={(bullets) => setCard({ bullets })} optional rows={3} />
        </div>
      ) : null}
      <ListEditor label="Prompt" items={s.items} onChange={(items) => set({ items })} add={() => ({ prompt: "", answers: [""] })}>
        {(it: Draft, put) => (
          <Row>
            <TextF label="Cue" value={it.prompt} onChange={(prompt) => put({ ...it, prompt })} placeholder="water / boil / at 100°C" />
            <LinesF label="Accepted sentences" value={it.answers} onChange={(answers) => put({ ...it, answers: answers ?? [] })} />
          </Row>
        )}
      </ListEditor>
    </div>
  );
}

function UnscrambleF({ s, set }: FormProps) {
  return (
    <ListEditor label="Sentence" items={s.items} onChange={(items) => set({ items })} add={() => ({ words: ["", ""] })}>
      {(it: Draft, put) => (
        <Row>
          <TextF
            label="Tiles in the right order"
            value={(it.words ?? []).map((w: string) => w.replace(/ /g, "_")).join(" ")}
            onChange={(v) => put({ ...it, words: v.split(" ").filter(Boolean).map((w) => w.replace(/_/g, " ")) })}
            hint="Separated by spaces; use _ to keep words on one tile (New_York). Learners see them shuffled."
          />
          <LinesF label="Other right orders (optional)" value={it.answers} onChange={(answers) => put({ ...it, answers })} optional rows={2} hint="Whole sentences, one per line." />
        </Row>
      )}
    </ListEditor>
  );
}

/** Click the gaps between words to mark where the word may go. */
function PositionsF({ sentence, word, positions, onChange }: { sentence: string; word: string; positions: number[]; onChange: (p: number[]) => void }) {
  const words = (sentence ?? "").split(/\s+/).filter(Boolean);
  const slot = (p: number) => {
    const on = positions.includes(p);
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={`Put “${word}” ${p < words.length ? `before “${words[p]}”` : "at the end"}`}
        onClick={() => onChange(on ? positions.filter((x) => x !== p) : [...positions, p].sort((a, b) => a - b))}
        className={`mx-0.5 rounded px-1 font-mono text-xs ${on ? "bg-success text-white" : "bg-paper-2 text-ink-soft hover:bg-gold-100"}`}
      >
        {on ? word || "+" : "+"}
      </button>
    );
  };
  return (
    <div>
      <span className={labelCls}>Right places (click the +)</span>
      <p className="leading-loose">
        {words.map((w, i) => (
          <span key={i}>
            {slot(i)}
            <span>{w}</span>{" "}
          </span>
        ))}
        {slot(words.length)}
      </p>
    </div>
  );
}

function InsertWordF({ s, set }: FormProps) {
  return (
    <ListEditor label="Sentence" items={s.items} onChange={(items) => set({ items })} add={() => ({ sentence: "", word: "", positions: [] })}>
      {(it: Draft, put) => (
        <>
          <Row>
            <TextF label="Sentence" value={it.sentence} onChange={(sentence) => put({ ...it, sentence, positions: [] })} />
            <TextF label="Word to insert" value={it.word} onChange={(word) => put({ ...it, word })} />
          </Row>
          <PositionsF sentence={it.sentence} word={it.word} positions={it.positions ?? []} onChange={(positions) => put({ ...it, positions })} />
        </>
      )}
    </ListEditor>
  );
}

function FindErrorF({ s, set }: FormProps) {
  return (
    <ListEditor label="Sentence" items={s.items} onChange={(items) => set({ items })} add={() => ({ sentence: "", answers: [""] })}>
      {(it: Draft, put) => (
        <Row>
          <TextF label="Sentence as learners see it" value={it.sentence} onChange={(sentence) => put({ ...it, sentence })} />
          <LinesF
            label="Corrected sentence(s)"
            value={it.answers}
            onChange={(answers) => put({ ...it, answers })}
            optional
            rows={2}
            hint="Leave empty when the sentence is already right."
          />
        </Row>
      )}
    </ListEditor>
  );
}

function RewriteF({ s, set }: FormProps) {
  return (
    <ListEditor label="Sentence" items={s.items} onChange={(items) => set({ items })} add={() => ({ source: "", answers: [""] })}>
      {(it: Draft, put) => (
        <>
          <Row>
            <TextF label="Original sentence" value={it.source} onChange={(source) => put({ ...it, source })} />
            <TextF
              label="Start of the new sentence (optional)"
              value={it.lead}
              onChange={(lead) => put({ ...it, lead: lead || undefined })}
              hint="Write ___ where the learner writes; then the answers are only the missing part."
            />
          </Row>
          <LinesF label="Accepted answers" value={it.answers} onChange={(answers) => put({ ...it, answers: answers ?? [] })} rows={2} />
        </>
      )}
    </ListEditor>
  );
}

function KeyWordF({ s, set }: FormProps) {
  return (
    <ListEditor label="Sentence" items={s.items} onChange={(items) => set({ items })} add={() => ({ source: "", keyword: "", before: "", after: "", answers: [""] })}>
      {(it: Draft, put) => (
        <>
          <Row>
            <TextF label="First sentence" value={it.source} onChange={(source) => put({ ...it, source })} />
            <TextF label="Key word" value={it.keyword} onChange={(keyword) => put({ ...it, keyword })} />
          </Row>
          <Row>
            <TextF label="Second sentence: before the gap" value={it.before} onChange={(before) => put({ ...it, before })} />
            <TextF label="Second sentence: after the gap" value={it.after} onChange={(after) => put({ ...it, after })} />
          </Row>
          <div className="grid gap-3 sm:grid-cols-[1fr_6rem_6rem]">
            <LinesF label="Accepted answers (the gap only)" value={it.answers} onChange={(answers) => put({ ...it, answers: answers ?? [] })} rows={2} hint="Each must include the key word and fit the word limit." />
            <NumberF label="Min words" value={it.min} onChange={(min) => put({ ...it, min })} min={1} optional />
            <NumberF label="Max words" value={it.max} onChange={(max) => put({ ...it, max })} min={1} optional />
          </div>
        </>
      )}
    </ListEditor>
  );
}

export function MatchF({ s, set }: FormProps) {
  return (
    <div className="space-y-4">
      <ListEditor label="Pair" items={s.pairs} min={2} onChange={(pairs) => set({ pairs })} add={() => ({ left: "", right: "" })}>
        {(p: Draft, put) => (
          <Row>
            <TextF label="Left" value={p.left} onChange={(left) => put({ ...p, left })} />
            <TextF label="Right (its match)" value={p.right} onChange={(right) => put({ ...p, right })} />
          </Row>
        )}
      </ListEditor>
      <LinesF label="Extra right-hand items (distractors)" value={s.extra} onChange={(extra) => set({ extra })} optional rows={2} />
    </div>
  );
}

function DialogueF({ s, set }: FormProps) {
  const roles: string[] = s.roles ?? ["A", "B"];
  return (
    <div className="space-y-4">
      <Row>
        <TextF label="First speaker (read aloud)" value={roles[0]} onChange={(v) => set({ roles: [v, roles[1]] })} />
        <TextF label="Second speaker (usually the learner)" value={roles[1]} onChange={(v) => set({ roles: [roles[0], v] })} />
      </Row>
      <ListEditor label="Turn" items={s.turns} min={2} onChange={(turns) => set({ turns })} add={() => ({ role: 0, text: "" })}>
        {(t: Draft, put) => {
          const learner = Array.isArray(t.answers);
          return (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <select aria-label="Speaker" value={t.role} onChange={(e) => put({ ...t, role: Number(e.target.value) })} className={`${inputCls} w-auto`}>
                  <option value={0}>{roles[0] || "Speaker 1"}</option>
                  <option value={1}>{roles[1] || "Speaker 2"}</option>
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={learner}
                    onChange={(e) => put(e.target.checked ? { role: t.role, id: t.id, cue: "", answers: [""] } : { role: t.role, id: t.id, text: "" })}
                  />
                  The learner says this line
                </label>
              </div>
              {learner ? (
                <Row>
                  <TextF label="Cue" value={t.cue} onChange={(cue) => put({ ...t, cue: cue || undefined })} placeholder="(turn on / the water heater)" />
                  <LinesF label="Accepted answers" value={t.answers} onChange={(answers) => put({ ...t, answers: answers ?? [] })} rows={2} />
                </Row>
              ) : (
                <TextF label="Line (read aloud)" value={t.text} onChange={(text) => put({ ...t, text })} />
              )}
            </>
          );
        }}
      </ListEditor>
    </div>
  );
}

function DictationF({ s, set }: FormProps) {
  return (
    <ListEditor label="Sentence" items={s.items} onChange={(items) => set({ items })} add={() => ({ text: "" })}>
      {(it: Draft, put) => (
        <Row>
          <TextF label="Sentence (read aloud)" value={it.text} onChange={(text) => put({ ...it, text })} />
          <LinesF label="Other accepted spellings (optional)" value={it.answers} onChange={(answers) => put({ ...it, answers })} optional rows={2} hint="For example with digits: 20 instead of twenty." />
        </Row>
      )}
    </ListEditor>
  );
}

function patternError(pattern: string) {
  try {
    new RegExp(pattern, "i");
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : "invalid";
  }
}

function WritingF({ s, set }: FormProps) {
  return (
    <div className="space-y-4">
      <TextF label="Task" value={s.brief} onChange={(brief) => set({ brief })} rows={4} hint="What to write about. Separate paragraphs with an empty line." />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberF label="Min words" value={s.minWords} onChange={(minWords) => set({ minWords })} min={1} />
        <NumberF label="Max words (optional)" value={s.maxWords} onChange={(maxWords) => set({ maxWords })} min={1} optional />
      </div>
      <ListEditor label="Target structure" items={s.checks} min={0} onChange={(checks) => set({ checks })} add={() => ({ id: `check${(s.checks?.length ?? 0) + 1}`, label: "", pattern: "" })}>
        {(c: Draft, put) => {
          const problem = c.pattern ? patternError(c.pattern) : null;
          return (
            <>
              <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                <TextF label="Id" value={c.id} onChange={(id) => put({ ...c, id })} />
                <InstructionsF label="Label" value={c.label} onChange={(label) => put({ ...c, label })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_6rem]">
                <TextF
                  label="Pattern (regular expression, any case)"
                  mono
                  value={c.pattern}
                  onChange={(pattern) => put({ ...c, pattern })}
                  hint={problem ? <span className="text-danger">{problem}</span> : "For example \\b(has|have)\\s+\\w+ed\\b"}
                />
                <NumberF label="Times" value={c.min} onChange={(min) => put({ ...c, min })} min={1} optional />
              </div>
            </>
          );
        }}
      </ListEditor>
      <TextF label="Model answer (shown after the first check)" value={s.model} onChange={(model) => set({ model: model || undefined })} rows={6} />
    </div>
  );
}

export const SECTION_FORMS: Record<EnglishKind, (p: FormProps) => ReactNode> = {
  cloze: (p) => <GapTextF {...p} pick={false} />,
  "word-bank": WordBankF,
  "pick-word": (p) => <GapTextF {...p} pick />,
  "multiple-choice": MultipleChoiceF,
  sort: SortF,
  table: TableF,
  prompts: PromptsF,
  unscramble: UnscrambleF,
  "insert-word": InsertWordF,
  "find-error": FindErrorF,
  rewrite: RewriteF,
  "key-word": KeyWordF,
  match: MatchF,
  dialogue: DialogueF,
  dictation: DictationF,
  writing: WritingF,
};
/* eslint-enable @typescript-eslint/no-explicit-any */
