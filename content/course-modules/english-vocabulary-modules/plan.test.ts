import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { courses } from "../../courses";
import { paths } from "../../paths";
import { englishVocabularyModules } from "../english-vocabulary";
import { englishVocabularyCourse, vocabularySections } from "./plan";
import { entriesOf, sectionWordPattern } from "./shared";
import { vocabularyTexts } from "./texts";

const DIR = path.join(process.cwd(), "content", "course-modules", "english-vocabulary");

describe("the English vocabulary course", () => {
  const units = vocabularySections.flatMap((s) => s.units);

  it("has the 100 units in order, each with enough words and sentences", () => {
    expect(units.map((u) => u.n)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    for (const u of units) {
      expect(entriesOf(u).length, `unit ${u.n}`).toBeGreaterThanOrEqual(12);
      expect(u.gaps.length, `unit ${u.n}`).toBeGreaterThanOrEqual(6);
      for (const [word, meaning, uk] of entriesOf(u)) expect(word && meaning && uk, `unit ${u.n}: ${word}`).toBeTruthy();
      for (const g of u.gaps) expect(g, `unit ${u.n}`).toMatch(/\[\[[^\]]+\]\]/);
    }
  });

  it("has no word twice in a unit", () => {
    for (const u of units) {
      const words = entriesOf(u).map((e) => e[0].toLowerCase());
      expect(words.filter((w, i) => words.indexOf(w) !== i), `unit ${u.n}`).toEqual([]);
    }
  });

  it("builds every module, practice and quiz", () => {
    expect(englishVocabularyModules.map((m) => m.slug)).toEqual([...vocabularySections.map((s) => s.slug), "final-test"]);
    const slides = englishVocabularyModules.flatMap((m) => m.slides);
    expect(slides.filter((s) => s.kind === "lecture")).toHaveLength(101);
    for (const s of slides) if (s.kind === "quiz") expect(s.questions.length, s.slug).toBeGreaterThanOrEqual(4);
  });

  it("has every slide text, and the generated ones are up to date (npx tsx scripts/build-english-vocabulary.ts)", () => {
    for (const [name, body] of Object.entries(vocabularyTexts(vocabularySections)))
      expect(readFileSync(path.join(DIR, name), "utf8").replace(/\r\n/g, "\n"), name).toBe(body);
    for (const s of englishVocabularyModules.flatMap((m) => m.slides))
      if (s.kind !== "quiz") for (const lang of ["en", "uk"]) expect(existsSync(path.join(DIR, `${s.slug}.${lang}.md`)), `${s.slug}.${lang}.md`).toBe(true);
  });

  it("gives every section a model answer that passes its own checks", () => {
    for (const s of vocabularySections) {
      const words = s.overToYou.model.split(/\s+/).length;
      expect(words, s.slug).toBeGreaterThanOrEqual(s.overToYou.minWords ?? 80);
      expect(words, s.slug).toBeLessThanOrEqual(s.overToYou.maxWords ?? 160);
      expect(s.overToYou.model.match(new RegExp(sectionWordPattern(s), "gi"))?.length ?? 0, s.slug).toBeGreaterThanOrEqual(6);
    }
  });

  it("is in the catalogue and on every path that teaches English, before the grammar courses", () => {
    expect(courses.map((c) => c.slug)).toContain(englishVocabularyCourse.slug);
    for (const p of paths) {
      const steps = p.steps.map((s) => s.course);
      if (!steps.includes("english-intermediate")) continue;
      expect(steps.indexOf("english-vocabulary"), p.slug).toBe(steps.indexOf("english-intermediate") - 1);
    }
  });
});
