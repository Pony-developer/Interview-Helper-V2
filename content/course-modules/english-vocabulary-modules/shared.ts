import type { EnglishSpecInput } from "@/lib/english";
import { englishPractice, qe } from "../english-modules/shared";
import type { Localized, ModuleDef, QuizQuestionDef, SlideDef } from "../types";

/**
 * The building blocks of "English Vocabulary: Pre-Intermediate and Intermediate".
 *
 * Every word is written once, as an Entry, and everything else is built from it: the lecture tables in
 * both interface languages (renderLecture → content/course-modules/english-vocabulary/<slug>.<en|uk>.md,
 * written by scripts/build-english-vocabulary.ts), the matching exercise, the distractors of the word bank,
 * the section quiz, the "Over to you" word check and the final test. A unit adds only what can't be derived:
 * its gap sentences and, where words are easily confused, a choice exercise.
 *
 * The course follows the topic syllabus of a classic A2–B1 vocabulary book (100 units in 18 sections); the
 * meanings, examples and exercises are all written for this course.
 */

export const L = (en: string, uk: string): Localized => ({ en, uk });

/** One word or phrase: the word, its meaning in simple English, the Ukrainian translation, an example. */
export type Entry = [word: string, meaning: string, uk: string, example?: string];

export type VocabGroup = { title: Localized; entries: Entry[]; note?: Localized };

export type VocabUnit = {
  /** The unit's number, 1–100. */
  n: number;
  /** Slide slugs are u<nn>-<slug> and u<nn>-<slug>-practice. */
  slug: string;
  title: Localized;
  intro?: Localized;
  groups: VocabGroup[];
  /** Sentences with [[gaps]], filled from a word bank. Each gap's answer is a word or form of the unit. */
  gaps: string[];
  /** Sentences with [[a/*b]] choices, for words that are easily confused. */
  pick?: string[];
  /** The words to match with their meanings; by default six spread across the unit. */
  match?: string[];
};

export type VocabSection = {
  slug: string;
  title: Localized;
  units: VocabUnit[];
  /** "Over to you": a short text about yourself that uses the section's words. */
  overToYou: { instructions: Localized; brief: string; model: string; minWords?: number; maxWords?: number };
};

const pad = (n: number) => String(n).padStart(2, "0");
export const lectureSlug = (u: VocabUnit) => `u${pad(u.n)}-${u.slug}`;
export const practiceSlug = (u: VocabUnit) => `${lectureSlug(u)}-practice`;
export const overToYouSlug = (s: VocabSection) => `${s.slug}-over-to-you`;
export const quizSlug = (s: VocabSection) => `${s.slug}-quiz`;

export const entriesOf = (u: VocabUnit) => u.groups.flatMap((g) => g.entries);

/** "get on (with sb)" → "get on": the part of a word that can stand in a sentence or a pattern. */
export const headword = (word: string) => word.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s*\/.*$/, "").trim();

/** Picks `count` items spread evenly across a list, always the same ones. */
function spread<T>(list: T[], count: number, offset = 0): T[] {
  if (list.length <= count) return list;
  const step = list.length / count;
  return Array.from({ length: count }, (_, i) => list[Math.floor(i * step + offset * step) % list.length]);
}

/** A small deterministic hash, so a quiz shuffles its options the same way on every build. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const cell = (s: string) => s.replace(/\|/g, "\\|");

/** The lecture text of a unit: one table per group, with the meaning in English or the translation in Ukrainian. */
export function renderLecture(u: VocabUnit, lang: "en" | "uk"): string {
  const out: string[] = [];
  if (u.intro) out.push(u.intro[lang], "");
  for (const g of u.groups) {
    out.push(`## ${g.title[lang]}`, "");
    out.push(lang === "en" ? "| Word | Meaning | Example |" : "| Слово | Переклад | Приклад |", "| --- | --- | --- |");
    for (const [word, meaning, uk, example] of g.entries)
      out.push(`| **${cell(word)}** | ${cell(lang === "en" ? meaning : uk)} | ${example ? `*${cell(example)}*` : ""} |`);
    if (g.note) out.push("", `> ${g.note[lang]}`);
    out.push("");
  }
  out.push(
    lang === "en"
      ? "**Tip:** say each new word aloud, then write it in your notebook with its meaning and an example from your own life."
      : "**Порада:** промовте кожне нове слово вголос, а тоді запишіть його в зошит зі значенням і прикладом із власного життя.",
  );
  return out.join("\n").trim() + "\n";
}

export function renderPractice(u: VocabUnit, lang: "en" | "uk"): string {
  return lang === "en"
    ? `Practise the words of unit ${u.n}, *${u.title.en}*: match them with their meanings, then use them in sentences.\n`
    : `Відпрацюйте слова розділу ${u.n}, *${u.title.uk}*: зіставте їх зі значеннями, а тоді вживіть у реченнях.\n`;
}

export function renderOverToYou(s: VocabSection, lang: "en" | "uk"): string {
  return lang === "en"
    ? `**Over to you.** Use the words of *${s.title.en}* to write about yourself, your life and your country. The checker counts how many of the section's words you use.\n`
    : `**Ваша черга.** Використайте слова розділу *${s.title.uk}*, щоб написати про себе, своє життя та свою країну. Перевірка рахує, скільки слів розділу ви вжили.\n`;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The unit's practice: match words and meanings, fill gaps from a bank, and choose between confusable words. */
export function unitExercise(u: VocabUnit): EnglishSpecInput {
  const entries = entriesOf(u);
  const byWord = new Map(entries.map((e) => [e[0], e]));
  const chosen = u.match
    ? u.match.map((w) => {
        const e = byWord.get(w);
        if (!e) throw new Error(`english vocabulary unit ${u.n}: "${w}" isn't one of its words`);
        return e;
      })
    : spread(
        entries.filter((e, i) => entries.findIndex((x) => x[1] === e[1]) === i),
        6,
      );
  const answers = new Set(u.gaps.flatMap((g) => [...g.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1].split("|")[0].toLowerCase())));
  const extra = spread(
    entries.map((e) => headword(e[0])).filter((w) => !answers.has(w.toLowerCase()) && !w.includes(" ")),
    2,
    0.5,
  );
  const sections: EnglishSpecInput["sections"] = [
    {
      kind: "match",
      instructions: { en: "Match the words with their meanings.", uk: "Зіставте слова з їхніми значеннями." },
      pairs: chosen.map((e) => ({ left: e[0], right: e[1] })),
    },
    {
      kind: "word-bank",
      instructions: { en: "Complete the sentences with words from the bank.", uk: "Доповніть речення словами з банку." },
      layout: "lines",
      text: u.gaps.join("\n"),
      extra,
    },
  ];
  if (u.pick?.length)
    sections.push({
      kind: "pick-word",
      instructions: { en: "Choose the right word.", uk: "Оберіть правильне слово." },
      layout: "lines",
      text: u.pick.join("\n"),
    });
  return { sections };
}

/** The section's quiz: which word has this meaning? Two words of every unit, distractors from the section. */
export function sectionQuiz(s: VocabSection): QuizQuestionDef[] {
  const all = s.units.flatMap(entriesOf);
  const questions: QuizQuestionDef[] = [];
  for (const u of s.units) {
    const own = entriesOf(u).filter((e, i, list) => list.findIndex((x) => x[1] === e[1]) === i);
    for (const [k, e] of spread(own, s.units.length > 5 ? 1 : 2, 0.3).entries()) {
      const others = all.filter((x) => x[0] !== e[0] && x[1] !== e[1]);
      const h = hash(e[0] + s.slug);
      const distractors: string[] = [];
      for (let i = 0; distractors.length < 3 && i < others.length; i++) {
        const w = others[(h + i * 7919) % others.length][0];
        if (!distractors.includes(w) && w !== e[0]) distractors.push(w);
      }
      const at = h % 4;
      const options = [...distractors];
      options.splice(at, 0, e[0]);
      questions.push(
        qe(`u${u.n}-${k + 1}`, `Which word or phrase means “${e[1]}”?`, `Яке слово чи вираз означає «${e[2]}»?`, options, "abcd"[at]),
      );
    }
  }
  return questions;
}

/** The pattern that finds the section's words in a learner's text. */
export function sectionWordPattern(s: VocabSection): string {
  const words = new Set<string>();
  for (const e of s.units.flatMap(entriesOf)) {
    const w = headword(e[0])
      .toLowerCase()
      .replace(/[.?!,…]+$/, "")
      .replace(/^(be|a|an|the|to) /, "")
      .replace(/ (sb|sth)$/, "");
    if (/^[a-z][a-z' -]*[a-z]$/.test(w) && w.length > 3) words.add(w);
  }
  const list = [...words].sort((a, b) => b.length - a.length).map(escapeRegex);
  return `\\b(${list.join("|")})`;
}

export function overToYouExercise(s: VocabSection): EnglishSpecInput {
  const o = s.overToYou;
  return {
    sections: [
      {
        kind: "writing",
        instructions: o.instructions,
        brief: o.brief,
        minWords: o.minWords ?? 80,
        maxWords: o.maxWords ?? 160,
        checks: [
          {
            id: "section-words",
            label: { en: "words and phrases from this section", uk: "слова та вирази з цього розділу" },
            pattern: sectionWordPattern(s),
            min: 6,
          },
        ],
        model: o.model,
      },
    ],
  };
}

export function unitSlides(u: VocabUnit): SlideDef[] {
  return [
    { kind: "lecture", slug: lectureSlug(u), title: L(`${u.n}. ${u.title.en}`, `${u.n}. ${u.title.uk}`) },
    englishPractice({ slug: practiceSlug(u), title: L(`Practice: ${u.title.en.toLowerCase()}`, `Практика: ${u.title.uk.toLowerCase()}`), exercise: unitExercise(u) }),
  ];
}

export function sectionModule(s: VocabSection, before: SlideDef[] = []): ModuleDef {
  const first = s.units[0].n;
  const last = s.units[s.units.length - 1].n;
  const range = first === last ? `${first}` : `${first}–${last}`;
  return {
    slug: s.slug,
    title: L(`Units ${range}. ${s.title.en}`, `Розділи ${range}. ${s.title.uk}`),
    slides: [
      ...before,
      ...s.units.flatMap(unitSlides),
      englishPractice({ slug: overToYouSlug(s), title: L("Over to you", "Ваша черга"), exercise: overToYouExercise(s) }),
      { kind: "quiz", slug: quizSlug(s), title: L("Section quiz", "Тест розділу"), questions: sectionQuiz(s) },
    ],
  };
}

/** The final test: one word from every unit, in a multiple-choice exercise. */
export function finalTestExercise(sections: VocabSection[]): EnglishSpecInput {
  const units = sections.flatMap((s) => s.units);
  const all = units.flatMap(entriesOf);
  const items = units
    .filter((u) => u.n % 4 === 1)
    .map((u) => {
      const own = entriesOf(u);
      const e = own[hash(u.slug) % own.length];
      const h = hash(e[0]);
      const others = all.filter((x) => x[1] !== e[1] && x[0] !== e[0]);
      const options: string[] = [];
      for (let i = 0; options.length < 2 && i < others.length; i++) {
        const w = others[(h + i * 104729) % others.length][0];
        if (!options.includes(w)) options.push(w);
      }
      const at = h % 3;
      options.splice(at, 0, e[0]);
      return { prompt: `${e[1]} (unit ${u.n})`, options, answer: at };
    });
  return {
    sections: [
      {
        kind: "multiple-choice",
        instructions: { en: "Choose the word or phrase that matches each meaning.", uk: "Оберіть слово чи вираз, що відповідає кожному значенню." },
        items,
      },
    ],
  };
}
