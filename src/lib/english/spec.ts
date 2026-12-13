/**
 * The exercise format of "english" practices. A practice slide keeps its exercise in `setup` as JSON
 * (EnglishSpec): one or more sections, each played in one of the playgrounds below. The learner's answers
 * are checked in the browser (./check.ts) and graded on the server like any checklist practice.
 *
 * Playgrounds, after the exercise types of an intermediate grammar book:
 *   cloze            a text with gaps to type into; a hint in brackets ("(change)") says which verb to use
 *   word-bank        a text with gaps filled from a bank of words (for/since, prepositions, particles…)
 *   pick-word        a text where each gap offers alternatives to choose from ("We know/have known…")
 *   multiple-choice  short exchanges with a gap and options A, B, C
 *   sort             words or phrases sorted into groups, optionally with the form to write (fly → flies)
 *   table            a table of forms with blank cells (irregular verbs, comparatives, tense forms)
 *   prompts          cues expanded into full sentences ("water / boil / at 100°C"), optionally from a fact card
 *   unscramble       word tiles put into the right order (questions, adverb order, indirect questions)
 *   insert-word      a word placed at the right point of a sentence (adverbs of frequency, yet, already…)
 *   find-error       spot and fix the mistake, or say the sentence is right
 *   rewrite          a sentence rewritten in another structure (reported speech, the passive, conditionals)
 *   key-word         "complete the second sentence with two to five words, including the word given"
 *   match            items paired with their partners (phrasal verbs and meanings, halves of sentences)
 *   dialogue         pair work: listen to one part, answer as the other, by typing or speaking
 *   dictation        listen and write what you hear
 *   writing          a guided writing task checked for length and the target structures
 *
 * Gap texts (cloze, word-bank, pick-word, table cells) mark gaps with double brackets:
 *   [[is changing|'s changing::change]]  accepted answers separated by "|", a hint after "::"
 *   [[=is]]                               a worked example: shown filled in, not graded
 *   [[know/*have known]]                  pick-word: the options, the right one marked with "*"
 */
import { z } from "zod";
import { keyWordProblem } from "./normalize";

const text = z.string().min(1);
/** Instructions may be given once (English) or in both interface languages. */
const instructions = z.union([text, z.object({ en: text, uk: text })]);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/i, "letters, digits and dashes");
const answers = z.array(z.string()).min(1);

const base = {
  id: id.optional(),
  /** What to do, as the book's rubric says it. */
  instructions,
  /** A worked example shown under the instructions ("e.g. More people are recycling rubbish nowadays."). */
  example: text.optional(),
};

/** How a gap text is laid out: running text, numbered lines, a letter, or a dialogue ("Name: line"). */
const layout = z.enum(["text", "lines", "letter", "dialogue"]).optional();

/** A small card of facts to talk or write about: a table, or a list. */
const card = z.object({
  title: text.optional(),
  columns: z.array(z.string()).optional(),
  rows: z.array(z.array(z.string())).optional(),
  bullets: z.array(text).optional(),
});

const item = { id: id.optional() };

const sectionSchema = z.discriminatedUnion("kind", [
  z.object({ ...base, kind: z.literal("cloze"), layout, text }),
  z.object({
    ...base,
    kind: z.literal("word-bank"),
    layout,
    text,
    /** Distractors added to the bank. */
    extra: z.array(text).optional(),
    /** A word may be used more than once (for/since); the bank then lists each word once. */
    reuse: z.boolean().optional(),
  }),
  z.object({ ...base, kind: z.literal("pick-word"), layout, text }),
  z.object({
    ...base,
    kind: z.literal("multiple-choice"),
    items: z.array(z.object({ ...item, prompt: text, options: z.array(text).min(2).max(5), answer: z.number().int().min(0) })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("sort"),
    groups: z.array(z.object({ id, label: text })).min(2),
    items: z.array(z.object({ ...item, text, group: id, form: answers.optional() })).min(1),
  }),
  z.object({ ...base, kind: z.literal("table"), columns: z.array(text).min(1), rows: z.array(z.array(z.string())).min(1) }),
  z.object({
    ...base,
    kind: z.literal("prompts"),
    card: card.optional(),
    items: z.array(z.object({ ...item, prompt: text, answers })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("unscramble"),
    /** `words`: the tiles in the right order. `answers`: other orders that are also right, as sentences. */
    items: z.array(z.object({ ...item, words: z.array(text).min(2), answers: z.array(text).optional() })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("insert-word"),
    /** `positions`: how many words of the sentence stand before the inserted word, for each right place. */
    items: z.array(z.object({ ...item, sentence: text, word: text, positions: z.array(z.number().int().min(0)).min(1) })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("find-error"),
    /** `answers`: the corrected sentence(s). Leave it out when the sentence is already right. */
    items: z.array(z.object({ ...item, sentence: text, answers: answers.optional() })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("rewrite"),
    /**
     * `lead`: the start of the new sentence, with "___" where the learner writes; the answers then are only
     * what goes into the gap. Without a lead the learner writes the whole sentence.
     */
    items: z.array(z.object({ ...item, source: text, lead: text.optional(), answers })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("key-word"),
    items: z
      .array(
        z.object({
          ...item,
          source: text,
          keyword: text,
          before: z.string(),
          after: z.string(),
          answers,
          min: z.number().int().min(1).optional(),
          max: z.number().int().min(1).optional(),
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("match"),
    pairs: z.array(z.object({ ...item, left: text, right: text })).min(2),
    /** Right-hand items that match nothing. */
    extra: z.array(text).optional(),
  }),
  z.object({
    ...base,
    kind: z.literal("dialogue"),
    roles: z.tuple([text, text]),
    /** Lines with `answers` are the learner's: `cue` says what to say ("(turn on / the water heater)"). */
    turns: z.array(z.object({ ...item, role: z.union([z.literal(0), z.literal(1)]), text: text.optional(), cue: text.optional(), answers: answers.optional() })).min(2),
  }),
  z.object({
    ...base,
    kind: z.literal("dictation"),
    items: z.array(z.object({ ...item, text, answers: z.array(text).optional() })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("writing"),
    /** The task, with the facts to use. Paragraphs are separated by blank lines. */
    brief: text,
    minWords: z.number().int().min(1),
    maxWords: z.number().int().min(1).optional(),
    /** Target structures: `pattern` is a case-insensitive regular expression that must match `min` times (1). */
    checks: z.array(z.object({ id, label: instructions, pattern: text, min: z.number().int().min(1).optional() })),
    /** A model answer, shown after the first check. */
    model: text.optional(),
  }),
]);

export const englishSpecSchema = z.object({ sections: z.array(sectionSchema).min(1) });

export type EnglishSpecInput = z.input<typeof englishSpecSchema>;
type RawSection = z.infer<typeof sectionSchema>;
export type EnglishKind = RawSection["kind"];
export const ENGLISH_KINDS = sectionSchema.options.map((o) => o.shape.kind.value) as EnglishKind[];
export type Instructions = z.infer<typeof instructions>;
export type FactCard = z.infer<typeof card>;

// ── Gap texts ───────────────────────────────────────────────────────────────

export type Gap = {
  id: string;
  /** Accepted answers (cloze, word-bank, table) or the options (pick-word). */
  answers: string[];
  /** pick-word: the options in order; `answers` holds the right one(s). */
  options?: string[];
  hint?: string;
  /** A worked example: shown filled in, not graded. */
  example?: boolean;
};
export type Segment = { type: "text"; text: string } | { type: "gap"; gap: Gap };

const GAP = /\[\[(.*?)\]\]/g;

/**
 * Splits a gap text into text and gaps. Graded gaps are numbered from 1 in the order they appear; examples
 * get no number. `prefix` makes the ids of table cells unique.
 */
export function parseGaps(source: string, pick: boolean, prefix = ""): { segments: Segment[]; errors: string[] } {
  const segments: Segment[] = [];
  const errors: string[] = [];
  let last = 0;
  let n = 0;
  for (const m of source.matchAll(GAP)) {
    if (m.index > last) segments.push({ type: "text", text: source.slice(last, m.index) });
    last = m.index + m[0].length;
    let body = m[1];
    const example = body.startsWith("=");
    if (example) body = body.slice(1);
    const [main, hint] = body.split("::");
    const gap: Gap = { id: example ? `${prefix}ex${segments.length}` : `${prefix}${++n}`, answers: [], hint: hint?.trim() || undefined, example };
    if (pick) {
      const options = main.split("/").map((o) => o.trim());
      gap.options = options.map((o) => o.replace(/^\*/, "").trim());
      gap.answers = options.filter((o) => o.startsWith("*")).map((o) => o.slice(1).trim());
      if (gap.options.length < 2 || gap.answers.length === 0) errors.push(`"${m[0]}" needs two or more options, the right one marked with *`);
    } else {
      gap.answers = main.split("|").map((a) => a.trim());
      if (gap.answers.every((a) => !a)) errors.push(`"${m[0]}" has no answer`);
    }
    segments.push({ type: "gap", gap });
  }
  if (last < source.length) segments.push({ type: "text", text: source.slice(last) });
  if (source.includes("[[") && !segments.some((s) => s.type === "gap")) errors.push("a gap isn't closed with ]]");
  return { segments, errors };
}

// ── Normalised exercises ────────────────────────────────────────────────────

/** Every graded item has an id; gap texts are split into segments. */
export type Section =
  | (Extract<RawSection, { kind: "cloze" | "word-bank" | "pick-word" }> & { id: string; segments: Segment[] })
  | (Extract<RawSection, { kind: "table" }> & { id: string; cells: Segment[][][] })
  | WithIds<Extract<RawSection, { kind: "multiple-choice" | "sort" | "prompts" | "unscramble" | "insert-word" | "find-error" | "rewrite" | "key-word" | "dictation" }>, "items">
  | WithIds<Extract<RawSection, { kind: "match" }>, "pairs">
  | WithIds<Extract<RawSection, { kind: "dialogue" }>, "turns">
  | (Extract<RawSection, { kind: "writing" }> & { id: string });

/** Distributes over a union of sections, so each kind keeps its own fields. */
type WithIds<S, K extends string> = S extends unknown
  ? Omit<S, K | "id"> & { id: string } & { [P in K & keyof S]: S[P] extends (infer I)[] ? (I & { id: string })[] : never }
  : never;

export type EnglishSpec = { sections: Section[] };
export type SectionOf<K extends EnglishKind> = Extract<Section, { kind: K }>;

function withIds<T extends { id?: string }>(list: T[]): (T & { id: string })[] {
  return list.map((x, i) => ({ ...x, id: x.id ?? String(i + 1) }));
}

const NUMBERED: Record<string, string> = { sections: "section", items: "item", pairs: "pair", turns: "turn", groups: "group", checks: "check", rows: "row", options: "option", answers: "answer" };

/** "sections.3.items.0.positions" → "section 4, item 1, positions": positions count from 1, as editors see them. */
function readablePath(path: PropertyKey[]): string {
  const out: string[] = [];
  for (let i = 0; i < path.length; i++) {
    const key = String(path[i]);
    const next = path[i + 1];
    if (NUMBERED[key] && typeof next === "number") {
      out.push(`${NUMBERED[key]} ${next + 1}`);
      i++;
    } else out.push(key);
  }
  return out.join(", ") || "exercise";
}

/** Reads, validates and normalises an exercise. `errors` explain what is wrong when `spec` is null. */
export function readEnglishSpec(input: unknown): { spec: EnglishSpec | null; errors: string[] } {
  const parsed = englishSpecSchema.safeParse(input);
  if (!parsed.success) return { spec: null, errors: parsed.error.issues.map((i) => `${readablePath(i.path)}: ${i.message}`) };
  const errors: string[] = [];
  const sectionIds = new Set<string>();
  const sections = parsed.data.sections.map((raw, si): Section => {
    const sid = raw.id ?? String(si + 1);
    const where = `section ${sid}`;
    if (sectionIds.has(sid)) errors.push(`${where}: duplicate section id`);
    sectionIds.add(sid);
    let section: Section;
    switch (raw.kind) {
      case "cloze":
      case "word-bank":
      case "pick-word": {
        const { segments, errors: e } = parseGaps(raw.text, raw.kind === "pick-word");
        errors.push(...e.map((x) => `${where}: ${x}`));
        if (!segments.some((s) => s.type === "gap" && !s.gap.example)) errors.push(`${where}: no gaps to fill`);
        section = { ...raw, id: sid, segments };
        break;
      }
      case "table": {
        const cells = raw.rows.map((row, r) =>
          row.map((cell, c) => {
            const { segments, errors: e } = parseGaps(cell, false, `r${r + 1}c${c + 1}-`);
            errors.push(...e.map((x) => `${where}: ${x}`));
            return segments;
          }),
        );
        if (raw.rows.some((r) => r.length !== raw.columns.length)) errors.push(`${where}: every row needs ${raw.columns.length} cells`);
        section = { ...raw, id: sid, cells };
        break;
      }
      case "match":
        section = { ...raw, id: sid, pairs: withIds(raw.pairs) };
        break;
      case "dialogue": {
        section = { ...raw, id: sid, turns: withIds(raw.turns) };
        for (const t of raw.turns) if (!t.text && !t.answers) errors.push(`${where}: a turn needs text or answers`);
        if (!raw.turns.some((t) => t.answers)) errors.push(`${where}: no turn for the learner`);
        break;
      }
      case "writing":
        section = { ...raw, id: sid };
        for (const c of raw.checks) {
          try {
            new RegExp(c.pattern, "i");
          } catch {
            errors.push(`${where}/${c.id}: bad pattern`);
          }
          // "\b" written in a JS string without escaping becomes a backspace and never matches.
          if (/[\x00-\x08\x0b-\x1f]/.test(c.pattern)) errors.push(`${where}/${c.id}: the pattern contains a control character (escape its backslashes)`);
        }
        break;
      default:
        section = { ...raw, id: sid, items: withIds(raw.items as { id?: string }[]) } as Section;
    }
    // Kind-specific consistency
    if (section.kind === "multiple-choice")
      for (const it of section.items) if (it.answer >= it.options.length) errors.push(`${where}/${it.id}: answer is not one of the options`);
    if (section.kind === "sort") {
      const groups = new Set(section.groups.map((g) => g.id));
      for (const it of section.items) if (!groups.has(it.group)) errors.push(`${where}/${it.id}: unknown group "${it.group}"`);
    }
    if (section.kind === "insert-word")
      for (const it of section.items) {
        const n = it.sentence.split(/\s+/).length;
        if (it.positions.some((p) => p > n)) errors.push(`${where}/${it.id}: a position is past the end of the sentence`);
      }
    if (section.kind === "rewrite")
      for (const it of section.items) if (it.lead && it.lead.split("___").length !== 2) errors.push(`${where}/${it.id}: the lead needs exactly one ___`);
    if (section.kind === "key-word")
      for (const it of section.items)
        for (const a of it.answers) {
          const problem = keyWordProblem(a, it.keyword, it.min, it.max);
          if (problem)
            errors.push(`${where}/${it.id}: the answer "${a}" ${problem === "keyword" ? "doesn't include the key word" : `is too ${problem} (${it.min ?? 2}–${it.max ?? 5} words)`}`);
        }
    const ids = itemIds(section);
    if (new Set(ids).size !== ids.length) errors.push(`${where}: duplicate item ids`);
    return section;
  });
  return errors.length ? { spec: null, errors } : { spec: { sections }, errors: [] };
}

/** Parses a slide's `setup`; null when it isn't a valid exercise. */
export function parseEnglishSpec(setup: string): EnglishSpec | null {
  try {
    return readEnglishSpec(JSON.parse(setup)).spec;
  } catch {
    return null;
  }
}

/** The graded items of a section, in order. Writing tasks are graded on length and on each target structure. */
export function itemIds(section: Section): string[] {
  switch (section.kind) {
    case "cloze":
    case "word-bank":
    case "pick-word":
      return gapsOf(section.segments).map((g) => g.id);
    case "table":
      return section.cells.flatMap((row) => row.flatMap((cell) => gapsOf(cell).map((g) => g.id)));
    case "match":
      return section.pairs.map((p) => p.id);
    case "dialogue":
      return section.turns.filter((t) => t.answers).map((t) => t.id);
    case "writing":
      return ["words", ...section.checks.map((c) => c.id)];
    default:
      return section.items.map((i) => i.id);
  }
}

export function gapsOf(segments: Segment[]): Gap[] {
  return segments.flatMap((s) => (s.type === "gap" && !s.gap.example ? [s.gap] : []));
}

/** Instructions in the learner's interface language. */
export function localize(text: Instructions, locale: "en" | "uk"): string {
  return typeof text === "string" ? text : text[locale];
}
