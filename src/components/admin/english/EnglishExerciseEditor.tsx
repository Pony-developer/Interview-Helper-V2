"use client";

import { AlertTriangle, ArrowDown, ArrowUp, Braces, CheckCircle2, LayoutList, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EnglishWorkbook } from "@/components/english/EnglishWorkbook";
import { ENGLISH_KINDS, passingEnglishOutput, readEnglishSpec, type EnglishKind, type EnglishSpec } from "@/lib/english";
import { englishDemo } from "@/lib/english/demo";
import { btn, CodeArea, inputCls } from "../fields";
import { InstructionsF, SECTION_FORMS, TextF, type Draft } from "./section-forms";

export const KIND_LABELS: Record<EnglishKind, string> = {
  cloze: "Gap fill — type the answer",
  "word-bank": "Word bank — fill gaps from a list",
  "pick-word": "Choose the word — options inside the sentence",
  "multiple-choice": "A, B or C",
  sort: "Sort into groups",
  table: "Table of forms",
  prompts: "Make sentences from cues (with an optional fact card)",
  unscramble: "Word order — tiles",
  "insert-word": "Word position — click where it goes",
  "find-error": "Find and correct the mistake",
  rewrite: "Rewrite the sentence",
  "key-word": "Key word transformation (2–5 words)",
  match: "Match pairs",
  dialogue: "Dialogue — listen and answer",
  dictation: "Dictation — listen and write",
  writing: "Guided writing",
};

/** Lists whose blank lines are dropped on save; an empty list is removed (an optional field, or an error). */
const STRING_LISTS = new Set(["answers", "options", "extra", "bullets", "form", "words"]);
/** Optional text fields that are removed when empty. */
const OPTIONAL_TEXT = new Set(["example", "lead", "cue", "model", "title"]);

/** The draft as it is saved: blank list entries and empty optional fields removed. */
export function cleanDraft(value: unknown, key = ""): unknown {
  if (Array.isArray(value)) {
    if (STRING_LISTS.has(key) && value.every((x) => typeof x === "string")) return value.map((x: string) => x.trim()).filter(Boolean);
    return value.map((x) => cleanDraft(x));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const c = cleanDraft(v, k);
      if (c === undefined) continue;
      if (Array.isArray(c) && c.length === 0 && STRING_LISTS.has(k)) continue;
      if (typeof c === "string" && !c.trim() && OPTIONAL_TEXT.has(k)) continue;
      out[k] = c;
    }
    return out;
  }
  return value;
}

/** A starting section of each kind: the demo exercise's section, without its id. */
function template(kind: EnglishKind): Draft {
  const s = englishDemo.sections.find((x) => x.kind === kind)!;
  const copy = structuredClone(s) as Draft;
  delete copy.id;
  return copy;
}

function parse(setup: string): Draft | null {
  if (!setup.trim()) return { sections: [] };
  try {
    const v = JSON.parse(setup) as unknown;
    return v && typeof v === "object" && Array.isArray((v as Draft).sections) ? (v as Draft) : null;
  } catch {
    return null;
  }
}

type Props = {
  /** The exercise JSON stored in the slide's `setup`. */
  setup: string;
  onChange: (setup: string) => void;
  /** Called with the expected checklist whenever the exercise is valid. */
  onExpected: (output: string) => void;
};

/**
 * Editor of an English exercise for the admin panel: one form per section in the playground it uses, a JSON
 * mode for anything else, live validation, and a preview that plays the exercise exactly as learners will.
 * The expected result is derived from the exercise, so it is kept up to date automatically.
 */
export function EnglishExerciseEditor({ setup, onChange, onExpected }: Props) {
  const [draft, setDraft] = useState<Draft | null>(() => parse(setup));
  const [mode, setMode] = useState<"form" | "json">(() => (parse(setup) ? "form" : "json"));
  const [json, setJson] = useState(() => {
    const d = parse(setup);
    return d ? JSON.stringify(d, null, 2) : setup;
  });
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [adding, setAdding] = useState<EnglishKind>("cloze");

  const cleaned = useMemo(() => (draft ? (cleanDraft(draft) as Draft) : null), [draft]);
  const { spec, errors } = useMemo(() => (cleaned ? readEnglishSpec(cleaned) : { spec: null, errors: [] }), [cleaned]);

  // Keep the expected result in step with the exercise (also for slides saved before this editor).
  const expected = spec ? passingEnglishOutput(spec) : null;
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (expected !== null && expected !== sent.current) {
      sent.current = expected;
      onExpected(expected);
    }
  }, [expected, onExpected]);

  function update(next: Draft) {
    setDraft(next);
    onChange(JSON.stringify(cleanDraft(next)));
  }

  const sections: Draft[] = draft?.sections ?? [];
  const setSection = (i: number, patch: Draft) => update({ ...draft, sections: sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const move = (i: number, dir: -1 | 1) => {
    const next = [...sections];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    update({ ...draft, sections: next });
  };

  function toJson() {
    setJson(JSON.stringify(cleaned ?? { sections: [] }, null, 2));
    setJsonError(null);
    setMode("json");
  }

  function toForm() {
    const d = parse(json);
    if (!d) return setJsonError("The JSON can't be read, or it has no sections list. Fix it to use the form.");
    setDraft(d);
    setMode("form");
  }

  function editJson(text: string) {
    setJson(text);
    onChange(text);
    const d = parse(text);
    setJsonError(d ? null : "Not valid JSON yet.");
    if (d) setDraft(d);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Editing mode" className="flex gap-1 rounded-full bg-paper-2 p-1">
          <button type="button" aria-pressed={mode === "form"} onClick={toForm} className={`${btn.ghost} py-1 ${mode === "form" ? "bg-forest-700 text-white hover:bg-forest-700" : ""}`}>
            <LayoutList aria-hidden className="h-4 w-4" /> Form
          </button>
          <button type="button" aria-pressed={mode === "json"} onClick={toJson} className={`${btn.ghost} py-1 ${mode === "json" ? "bg-forest-700 text-white hover:bg-forest-700" : ""}`}>
            <Braces aria-hidden className="h-4 w-4" /> JSON
          </button>
        </div>
        <Validation errors={draft ? errors : [jsonError ?? "Not valid JSON."]} spec={spec} />
      </div>

      {mode === "json" ? (
        <div className="space-y-2">
          <CodeArea ariaLabel="Exercise JSON" language="json" value={json} onChange={editJson} rows={22} />
          <p className="text-xs text-ink-soft">The format is described in src/lib/english/spec.ts. Learners’ browsers read the exercise, answers included.</p>
        </div>
      ) : (
        <>
          {sections.length === 0 ? <p className="rounded-xl bg-paper-2 px-4 py-3 text-sm text-ink-muted">No sections yet. Add the first one below.</p> : null}
          <ol className="space-y-5">
            {sections.map((s, i) => {
              const Form = SECTION_FORMS[s.kind as EnglishKind];
              return (
                <li key={i} className="rounded-2xl border border-forest-200 bg-white p-4 shadow-sm">
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-800 font-bold text-gold-300">{i + 1}</span>
                    <span className="font-display font-bold text-forest-800">{KIND_LABELS[s.kind as EnglishKind] ?? s.kind}</span>
                    <input aria-label={`Section ${i + 1} id`} placeholder={`id (${i + 1})`} value={s.id ?? ""} onChange={(e) => setSection(i, { id: e.target.value || undefined })} className={`${inputCls} w-36 py-1`} />
                    <span className="ml-auto flex items-center gap-1">
                      <button type="button" aria-label={`Move section ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} className={`${btn.ghost} px-2`}>
                        <ArrowUp aria-hidden className="h-4 w-4" />
                      </button>
                      <button type="button" aria-label={`Move section ${i + 1} down`} disabled={i === sections.length - 1} onClick={() => move(i, 1)} className={`${btn.ghost} px-2`}>
                        <ArrowDown aria-hidden className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => update({ ...draft, sections: sections.filter((_, j) => j !== i) })} className={btn.danger}>
                        <Trash2 aria-hidden className="h-4 w-4" /> Remove
                      </button>
                    </span>
                  </div>
                  <div className="space-y-4">
                    <InstructionsF label="Instructions" value={s.instructions} onChange={(instructions) => setSection(i, { instructions })} />
                    <TextF label="Worked example (optional)" value={s.example} onChange={(example) => setSection(i, { example })} placeholder="e.g. More people are recycling rubbish nowadays." />
                    {Form ? <Form s={s} set={(patch) => setSection(i, patch)} /> : <p className="text-danger">Unknown kind “{String(s.kind)}”. Use the JSON mode.</p>}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-forest-600/40 p-3">
            <label htmlFor="english-add-kind" className="text-sm font-semibold text-ink">
              Add a section:
            </label>
            <select id="english-add-kind" value={adding} onChange={(e) => setAdding(e.target.value as EnglishKind)} className={`${inputCls} w-auto`}>
              {ENGLISH_KINDS.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => update({ ...(draft ?? {}), sections: [...sections, template(adding)] })} className={btn.primary}>
              <Plus aria-hidden className="h-4 w-4" /> Add
            </button>
            <span className="text-xs text-ink-soft">It starts with an example to replace.</span>
          </div>
        </>
      )}

      <Preview spec={spec} />
    </div>
  );
}

function Validation({ errors, spec }: { errors: string[]; spec: EnglishSpec | null }) {
  if (spec) {
    const items = passingEnglishOutput(spec).split("\n").length;
    return (
      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
        <CheckCircle2 aria-hidden className="h-4 w-4" /> Valid: {spec.sections.length} section{spec.sections.length === 1 ? "" : "s"}, {items} graded item{items === 1 ? "" : "s"}
      </p>
    );
  }
  return (
    <div role="alert" className="max-w-xl rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
      <p className="flex items-center gap-1.5 font-semibold">
        <AlertTriangle aria-hidden className="h-4 w-4" /> Can’t be saved yet
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {(errors.length ? errors : ["Add at least one section."]).slice(0, 8).map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

/** Plays the exercise as learners will; it restarts a moment after the exercise changes. */
function Preview({ spec }: { spec: EnglishSpec | null }) {
  const [open, setOpen] = useState(true);
  const [shown, setShown] = useState(spec);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!spec) return;
    const timer = setTimeout(() => setShown(spec), 600);
    return () => clearTimeout(timer);
  }, [spec]);

  const key = useMemo(() => `${round}:${JSON.stringify(shown)}`, [round, shown]);

  return (
    <section className="rounded-2xl border border-paper-3 bg-paper p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display font-bold text-forest-800">Preview</h3>
        <span className="flex gap-2">
          {open ? (
            <button type="button" onClick={() => setRound((r) => r + 1)} className={`${btn.ghost} py-1`}>
              <RotateCcw aria-hidden className="h-4 w-4" /> Restart
            </button>
          ) : null}
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${btn.secondary} py-1`}>
            {open ? "Hide" : "Show"}
          </button>
        </span>
      </div>
      {open ? (
        shown ? (
          <div className="pointer-events-auto">
            <EnglishWorkbook key={key} spec={shown} initial={{}} />
          </div>
        ) : (
          <p className="text-sm text-ink-muted">The preview appears when the exercise is valid.</p>
        )
      ) : null}
    </section>
  );
}
