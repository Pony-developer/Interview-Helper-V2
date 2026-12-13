import { describe, expect, it } from "vitest";
import { checkEnglish, passingEnglishOutput } from "./check";
import { englishDemo } from "./demo";
import { countWords, keyWordProblem, matchesAny, wordDiff } from "./normalize";
import { ENGLISH_KINDS, parseGaps, readEnglishSpec } from "./spec";

describe("matchesAny", () => {
  it("ignores case, punctuation, spacing and curly quotes", () => {
    expect(matchesAny("  she ISN’T  coming!", ["She isn't coming."])).toBe(true);
  });
  it("treats contractions as their full forms", () => {
    expect(matchesAny("I've been waiting", ["I have been waiting"])).toBe(true);
    expect(matchesAny("doesn't", ["does not"])).toBe(true);
    expect(matchesAny("can not", ["can't"])).toBe(true);
    expect(matchesAny("won't", ["will not"])).toBe(true);
  });
  it("reads 's as is, has or a possessive, and 'd as had or would", () => {
    expect(matchesAny("he's gone", ["he has gone"])).toBe(true);
    expect(matchesAny("he's going", ["he is going"])).toBe(true);
    expect(matchesAny("Tom's car", ["Tom's car"])).toBe(true);
    expect(matchesAny("she'd left", ["she had left"])).toBe(true);
  });
  it("rejects a different answer and an empty one", () => {
    expect(matchesAny("he goes", ["he is going"])).toBe(false);
    expect(matchesAny("", ["he is going"])).toBe(false);
  });
});

describe("helpers", () => {
  it("counts a contraction as two words", () => {
    expect(countWords("I've ever seen")).toBe(4);
    expect(keyWordProblem("I've ever seen", "ever")).toBeNull();
    expect(keyWordProblem("I have seen", "ever")).toBe("keyword");
    expect(keyWordProblem("ever", "ever")).toBe("short");
  });
  it("diffs words", () => {
    expect(wordDiff("she work here", "She works here")).toEqual([
      { op: "same", word: "She" },
      { op: "extra", word: "work" },
      { op: "missing", word: "works" },
      { op: "same", word: "here" },
    ]);
  });
  it("parses gaps, hints, examples and options", () => {
    const { segments, errors } = parseGaps("A [[=is]] B [[is going|'s going::go]] C", false);
    expect(errors).toEqual([]);
    const gaps = segments.flatMap((s) => (s.type === "gap" ? [s.gap] : []));
    expect(gaps[0].example).toBe(true);
    expect(gaps[1]).toMatchObject({ id: "1", answers: ["is going", "'s going"], hint: "go" });
    const pick = parseGaps("[[know/*have known]]", true).segments[0];
    expect(pick.type === "gap" && pick.gap.options).toEqual(["know", "have known"]);
  });
});

describe("the demo exercise", () => {
  const { spec, errors } = readEnglishSpec(englishDemo);

  it("is valid and uses every playground", () => {
    expect(errors).toEqual([]);
    expect(new Set(spec!.sections.map((s) => s.kind))).toEqual(new Set(ENGLISH_KINDS));
  });

  it("fails with no answers and passes with the key", () => {
    expect(checkEnglish(spec!, {}).correct).toBe(0);
    const key = {
      cloze: { 1: "'s shining", 2: "looks", 3: "get up", 4: "are taking" },
      bank: { 1: "since", 2: "for", 3: "since" },
      pick: { 1: "have known", 2: "is knocking" },
      choice: { 1: 1, 2: 1 },
      sort: { 1: { group: "es", form: "watches" }, 2: { group: "ies", form: "carries" }, 3: { group: "s", form: "enjoys" }, 4: { group: "es", form: "fixes" } },
      table: { "r2c2-1": "wrote", "r2c3-1": "written", "r3c1-1": "choose", "r3c3-1": "chosen" },
      prompts: { 1: "He always cycles to work.", 2: "Dan never eats breakfast" },
      unscramble: { 1: [0, 1, 2, 3, 4, 5], 2: [0, 1, 2, 3, 4, 5, 6] },
      insert: { 1: 1, 2: 2 },
      errors: { 1: "I know the answer.", 2: "She has lived here since 2010." },
      rewrite: { 1: "where I lived", 2: "He told us not to touch the cable" },
      keyword: { 1: "I've ever seen", 2: "have been building" },
      match: { 1: "stop working", 2: "begin suddenly", 3: "stop for the holidays" },
      dialogue: { 2: "No, I haven't turned it on yet.", 4: "Of course, I'll do it now." },
      dictation: { 1: "She's been working here for twenty years", 2: "water boils at one hundred degrees" },
      writing: {
        text: "Hi Jo! My town is changing fast. They are building a new bridge over the river, and more people are cycling to work. The old cinema has closed, but a big library has opened in the square. Rents are going up too, so some of my friends have moved to the next town. Come soon!",
      },
    };
    const run = checkEnglish(spec!, key);
    expect(run.sections.flatMap((s) => s.results.filter((r) => !r.ok).map((r) => `${s.id}.${r.id}`))).toEqual([]);
    expect(run.passed).toBe(true);
    expect(run.output).toBe(passingEnglishOutput(spec!));
  });

  it("accepts a repeated word inserted at an equivalent place", () => {
    const s = readEnglishSpec({ sections: [{ kind: "insert-word", instructions: "x", items: [{ sentence: "a a b", word: "c", positions: [0] }] }] }).spec!;
    expect(checkEnglish(s, { 1: { 1: 0 } }).passed).toBe(true);
  });
});

describe("validation", () => {
  it("explains what is wrong", () => {
    const { spec, errors } = readEnglishSpec({ sections: [{ kind: "multiple-choice", instructions: "x", items: [{ prompt: "p", options: ["a", "b"], answer: 3 }] }] });
    expect(spec).toBeNull();
    expect(errors[0]).toMatch(/answer is not one of the options/);
    expect(readEnglishSpec({ sections: [{ kind: "cloze", instructions: "x", text: "no gaps" }] }).errors[0]).toMatch(/no gaps/);
  });
});

describe("key words in contractions", () => {
  it("finds have in haven't and would in I'd", () => {
    expect(keyWordProblem("haven't gone out", "have")).toBeNull();
    expect(keyWordProblem("I'd rather walk", "would")).toBeNull();
  });
});
