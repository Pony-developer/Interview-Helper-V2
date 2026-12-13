/**
 * Checks a learner's answers to an "english" practice. Runs in the browser and in tests; the server only
 * compares the output ("[x] section.item" per graded item) with the expected one, like other checklist
 * practices.
 */
import { containsWord, countWords, matchesAny, normalizeText } from "./normalize";
import { gapsOf, itemIds, type EnglishSpec, type Gap, type Section } from "./spec";

/**
 * What the learner has answered, per section id and item id:
 *   gap texts, prompts, rewrite, key-word, dictation, dialogue, find-error: the text (string)
 *   pick-word: the chosen option; multiple-choice: the option index; insert-word: the position (number)
 *   sort: { group, form? }; unscramble: the tile indexes in order (number[]); match: the chosen right item
 *   writing: { text: string } under the item id "text"
 */
export type EnglishAnswers = Record<string, Record<string, unknown>>;

export type ItemResult = { id: string; ok: boolean };
export type SectionRun = { id: string; results: ItemResult[] };
export type EnglishRun = { sections: SectionRun[]; output: string; passed: boolean; correct: number; total: number };

const str = (v: unknown) => (typeof v === "string" ? v : "");

function gapOk(gap: Gap, value: unknown, pick: boolean) {
  const v = str(value);
  if (!v.trim()) return false;
  return pick ? gap.answers.some((a) => normalizeText(a) === normalizeText(v)) : matchesAny(v, gap.answers);
}

/** The sentence the learner built from tiles. */
export function tilesText(words: readonly string[], order: unknown): string {
  return Array.isArray(order) ? order.map((i) => words[i as number] ?? "").join(" ") : "";
}

/** The sentence with the word put after `position` words. */
export function insertAt(sentence: string, word: string, position: number): string {
  const words = sentence.split(/\s+/);
  return [...words.slice(0, position), word, ...words.slice(position)].join(" ");
}

/** Whether a "two to five words" answer has the key word and the right length. */
export function keyWordProblem(value: string, keyword: string, min = 2, max = 5): "keyword" | "short" | "long" | null {
  if (!containsWord(value, keyword)) return "keyword";
  const n = countWords(value);
  return n < min ? "short" : n > max ? "long" : null;
}

export function writingStats(section: Extract<Section, { kind: "writing" }>, text: string) {
  const words = normalizeText(text).split(" ").filter(Boolean).length;
  const lengthOk = words >= section.minWords && (section.maxWords === undefined || words <= section.maxWords);
  const checks = section.checks.map((c) => {
    const found = text.match(new RegExp(c.pattern, "gi"))?.length ?? 0;
    return { id: c.id, found, ok: found >= (c.min ?? 1) };
  });
  return { words, lengthOk, checks };
}

function checkSection(section: Section, a: Record<string, unknown>): ItemResult[] {
  switch (section.kind) {
    case "cloze":
    case "word-bank":
    case "pick-word":
      return gapsOf(section.segments).map((g) => ({ id: g.id, ok: gapOk(g, a[g.id], section.kind === "pick-word") }));
    case "table":
      return section.cells.flatMap((row) => row.flatMap((cell) => gapsOf(cell).map((g) => ({ id: g.id, ok: gapOk(g, a[g.id], false) }))));
    case "multiple-choice":
      return section.items.map((it) => ({ id: it.id, ok: a[it.id] === it.answer }));
    case "sort":
      return section.items.map((it) => {
        const v = a[it.id] as { group?: string; form?: string } | undefined;
        const formOk = !it.form || matchesAny(str(v?.form), it.form);
        return { id: it.id, ok: v?.group === it.group && formOk };
      });
    case "prompts":
    case "rewrite":
      return section.items.map((it) => ({ id: it.id, ok: matchesAny(str(a[it.id]), it.answers) }));
    case "dictation":
      return section.items.map((it) => ({ id: it.id, ok: matchesAny(str(a[it.id]), it.answers ?? [it.text]) }));
    case "key-word":
      return section.items.map((it) => {
        const v = str(a[it.id]);
        return { id: it.id, ok: keyWordProblem(v, it.keyword, it.min, it.max) === null && matchesAny(v, it.answers) };
      });
    case "unscramble":
      return section.items.map((it) => {
        const built = tilesText(it.words, a[it.id]);
        const complete = Array.isArray(a[it.id]) && (a[it.id] as unknown[]).length === it.words.length;
        return { id: it.id, ok: complete && matchesAny(built, [it.words.join(" "), ...(it.answers ?? [])]) };
      });
    case "insert-word":
      return section.items.map((it) => {
        const p = a[it.id];
        if (typeof p !== "number") return { id: it.id, ok: false };
        // Another position that gives the same sentence (a repeated word) is right as well.
        const built = insertAt(it.sentence, it.word, p);
        return { id: it.id, ok: it.positions.some((q) => normalizeText(insertAt(it.sentence, it.word, q)) === normalizeText(built)) };
      });
    case "find-error":
      return section.items.map((it) => {
        const v = a[it.id];
        if (typeof v !== "string") return { id: it.id, ok: false };
        return { id: it.id, ok: it.answers ? matchesAny(v, it.answers) : normalizeText(v) === normalizeText(it.sentence) };
      });
    case "match":
      return section.pairs.map((p) => ({ id: p.id, ok: typeof a[p.id] === "string" && a[p.id] === p.right }));
    case "dialogue":
      return section.turns.filter((t) => t.answers).map((t) => ({ id: t.id, ok: matchesAny(str(a[t.id]), t.answers!) }));
    case "writing": {
      const stats = writingStats(section, str(a.text));
      return [{ id: "words", ok: stats.lengthOk }, ...stats.checks.map((c) => ({ id: c.id, ok: c.ok }))];
    }
  }
}

export function checkEnglish(spec: EnglishSpec, answers: EnglishAnswers): EnglishRun {
  const sections = spec.sections.map((s) => ({ id: s.id, results: checkSection(s, answers[s.id] ?? {}) }));
  const all = sections.flatMap((s) => s.results.map((r) => ({ ...r, key: `${s.id}.${r.id}` })));
  const correct = all.filter((r) => r.ok).length;
  return {
    sections,
    output: all.map((r) => `[${r.ok ? "x" : " "}] ${r.key}`).join("\n"),
    passed: correct === all.length,
    correct,
    total: all.length,
  };
}

/** What a fully correct answer prints: the `expectedOutput` of an English practice. */
export function passingEnglishOutput(spec: EnglishSpec): string {
  return spec.sections.flatMap((s) => itemIds(s).map((id) => `[x] ${s.id}.${id}`)).join("\n");
}
