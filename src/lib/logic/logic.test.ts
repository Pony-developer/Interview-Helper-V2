import { describe, expect, it } from "vitest";
import { answerOk, checkLogic, judgeFormula, passingLogicOutput, readNumber, replayBisect, sameAnswer, solveLogic, vennRegions } from "./check";
import { logicDemo } from "./demo";
import { classify, counterexample, boolDomains, difference, namesOf, parseExpr, printExpr, tryParse } from "./expr";
import { gridSolutions } from "./grid";
import { checkProof, RULE_FORMS, RULE_IDS, type ProofStep } from "./proof";
import { LOGIC_KINDS, readLogicSpec, type ItemOf } from "./spec";
import { holds, makeWorld, worldCounterexample, worldDifference } from "./world";

const p = parseExpr;
const math = (s: string) => printExpr(p(s));

describe("formulas", () => {
  it("reads every notation with the usual precedence", () => {
    expect(p("!p && q || r -> s <-> t")).toEqual(p("(((!p && q) || r) -> s) <-> t"));
    expect(p("¬p ∧ q → r")).toEqual(p("not p and q implies r"));
    expect(p("p -> q -> r")).toEqual(p("p -> (q -> r)"));
    expect(p("!a == b")).toEqual(p("(!a) == b"));
    expect(p("x + 1 < 2 * y && user.isAdmin")).toEqual(p("((x + 1) < (2 * y)) && user.isAdmin"));
  });
  it("writes only the brackets that help", () => {
    expect(math("(p && q) || r")).toBe("(p ∧ q) ∨ r");
    expect(math("(p -> q) -> r")).toBe("(p → q) → r");
    expect(math("p -> (q -> r)")).toBe("p → (q → r)");
    expect(math("!(p || q || r)")).toBe("¬(p ∨ q ∨ r)");
    expect(printExpr(p("not (x >= 3 and y)"), "code")).toBe("!(x >= 3 && y)");
    expect(math("(all x: P(x)) -> some y: Q(y)")).toBe("(∀x: P(x)) → (∃y: Q(y))");
    for (const s of ["p - (q - r) == 1", "a -> b <-> c", "!(a && b) ^ c", "all x: P(x) && Q(x)"]) expect(p(printExpr(p(s), "code"))).toEqual(p(s));
  });
  it("explains errors", () => {
    const code = (s: string) => tryParse(s).error?.code;
    expect([code(""), code("p &&"), code("(p"), code("p q"), code("p # q"), code("all x P(x)")]).toEqual(["empty", "end", "unclosed", "unexpected", "char", "quantifier"]);
  });
  it("classifies, compares and finds counterexamples", () => {
    expect(classify(p("p || !p"))).toBe("tautology");
    expect(classify(p("p && !p"))).toBe("contradiction");
    expect(classify(p("p -> q"))).toBe("contingent");
    expect(difference(p("!(p && q)"), p("!p || !q"), boolDomains(["p", "q"]))).toBeNull();
    expect(difference(p("x > 10"), p("x >= 10"), { x: [0, 20] })).toEqual({ x: 10 });
    expect(counterexample([p("p -> q"), p("q")], p("p"), boolDomains(["p", "q"]))).toEqual({ p: false, q: true });
    expect(counterexample([p("p -> q"), p("!q")], p("!p"), boolDomains(["p", "q"]))).toBeNull();
  });
});

describe("worlds", () => {
  const w = makeWorld(["ann", "bob"], ["admin"], ["likes"], { admin: ["ann"], likes: ["ann>bob", "bob>bob"] });
  it("evaluates quantifiers", () => {
    expect(holds(p("some x: admin(x)"), w)).toBe(true);
    expect(holds(p("all x: admin(x)"), w)).toBe(false);
    expect(holds(p("some y: all x: likes(x, y)"), w)).toBe(true);
    expect(holds(p("all x: likes(x, x) -> x != ann"), w)).toBe(true);
    expect(holds(p("admin(ann) && !admin(bob)"), w)).toBe(true);
  });
  it("tells quantified formulas apart", () => {
    expect(worldDifference(p("!(all x: P(x))"), p("some x: !P(x)"))).toBeNull();
    expect(worldDifference(p("all x: some y: R(x, y)"), p("some y: all x: R(x, y)"))).not.toBeNull();
    expect(worldDifference(p("all x: A(x) -> B(x)"), p("all x: A(x) && B(x)"))).not.toBeNull();
    expect(worldCounterexample([p("all x: A(x) -> B(x)"), p("some x: A(x)")], p("some x: B(x)"))).toBeNull();
  });
});

describe("proofs", () => {
  const ok = (premises: string[], goal: string, steps: ProofStep[]) => checkProof(premises, goal, steps);
  it("describes every rule", () => {
    expect(Object.keys(RULE_FORMS).sort()).toEqual([...RULE_IDS].sort());
  });
  it("accepts conditional proof and reductio", () => {
    expect(ok(["p -> q", "q -> r"], "p -> r", [{ f: "p", rule: "assume", refs: [] }, { f: "q", rule: "mp", refs: [1, 3] }, { f: "r", rule: "mp", refs: [2, 4] }, { f: "p -> r", rule: "cp", refs: [] }]).done).toBe(true);
    expect(ok(["p -> q", "p -> !q"], "!p", [{ f: "p", rule: "assume", refs: [] }, { f: "q", rule: "mp", refs: [1, 3] }, { f: "!q", rule: "mp", refs: [2, 3] }, { f: "false", rule: "contra", refs: [4, 5] }, { f: "!p", rule: "raa", refs: [] }]).done).toBe(true);
  });
  it("rewrites one place inside a line", () => {
    expect(ok(["r -> !(p && q)"], "r -> !p || !q", [{ f: "r -> !p || !q", rule: "dem", refs: [1] }]).done).toBe(true);
    expect(ok(["p -> q"], "!q -> !p", [{ f: "!q -> !p", rule: "cp3", refs: [1] }]).done).toBe(true);
  });
  it("rejects fallacies, closed subproofs and open assumptions", () => {
    const first = (premises: string[], goal: string, steps: ProofStep[]) => ok(premises, goal, steps).lines.find((l) => l.problem)?.problem;
    expect(first(["p -> q", "q"], "p", [{ f: "p", rule: "mp", refs: [1, 2] }])).toBe("follow");
    expect(first(["p"], "p && q", [{ f: "q", rule: "assume", refs: [] }, { f: "q -> q", rule: "cp", refs: [] }, { f: "p && q", rule: "conj", refs: [1, 2] }])).toBe("scope");
    expect(ok(["p"], "q", [{ f: "q", rule: "assume", refs: [] }])).toMatchObject({ valid: true, done: false, open: 1 });
    expect(first(["p"], "q", [{ f: "p -> q", rule: "cp", refs: [] }])).toBe("noAssumption");
    expect(first(["p -> q"], "q", [{ f: "q", rule: "mp", refs: [1] }])).toBe("count");
  });
});

describe("answers", () => {
  it("compares short answers and reads numbers", () => {
    expect(sameAnswer(" O( n ) ", ["O(n)"])).toBe(true);
    expect(sameAnswer("−1", ["-1"])).toBe(true);
    expect(sameAnswer("1", ["-1"])).toBe(false);
    expect(sameAnswer("0.50", ["0.5"])).toBe(true);
    expect([readNumber("1,000,000"), readNumber("2.5 million"), readNumber("3e6"), readNumber("50%"), readNumber("many")]).toEqual([1e6, 2.5e6, 3e6, 50, null]);
    expect(answerOk({ id: "1", prompt: "x", range: [80, 100] }, "86.4")).toBe(true);
  });
  it("judges formulas by meaning, length and allowed connectives", () => {
    const it1 = { id: "1", prompt: "x", answer: "p -> q", max: 1 } as ItemOf<"formula">;
    expect(judgeFormula(it1, "p implies q").ok).toBe(true);
    expect(judgeFormula(it1, "!p || q")).toMatchObject({ problem: "long", used: 2 });
    expect(judgeFormula(it1, "q -> p")).toMatchObject({ problem: "differs", env: { p: true, q: false } });
    expect(judgeFormula(it1, "p -> z")).toMatchObject({ problem: "error" });
    expect(judgeFormula({ ...it1, max: undefined, ban: ["imp"] }, "p -> q")).toMatchObject({ problem: "banned" });
  });
  it("gives the unlucky answer to every test of a bisection", () => {
    expect(replayBisect(16, [8, 12, 14, 15])).toMatchObject({ lo: 16, hi: 16 });
    expect(replayBisect(16, [1, 2, 3, 4])).toMatchObject({ lo: 5, hi: 16 });
  });
  it("numbers the regions of a Venn diagram by membership", () => {
    expect(vennRegions(["A", "B"], "A && !B")).toEqual([1]);
    expect(vennRegions(["A", "B", "C"], "!(A || B || C)")).toEqual([0]);
  });
  it("solves grids", () => {
    const categories = [{ id: "p", label: "P", items: ["a", "b", "c"] }, { id: "q", label: "Q", items: ["x", "y", "z"] }];
    expect(gridSolutions(categories, ["x << y", "z = #1"]).solutions).toEqual([[[2], [0], [1]]]);
    expect(gridSolutions(categories, ["x << y"]).solutions).toHaveLength(2);
    expect(gridSolutions(categories, ["x = nobody"]).errors[0]).toMatch(/unknown item/);
  });
});

describe("the demo exercise", () => {
  const { spec, errors } = readLogicSpec(logicDemo);
  it("is valid and uses every playground", () => {
    expect(errors).toEqual([]);
    expect(new Set(spec!.sections.map((s) => s.kind))).toEqual(new Set(LOGIC_KINDS));
  });
  it("fails with no answers and passes with the key", () => {
    expect(checkLogic(spec!, {}).correct).toBe(0);
    const run = checkLogic(spec!, solveLogic(spec!));
    expect(run.sections.flatMap((s) => s.results.filter((r) => !r.ok).map((r) => `${s.id}.${r.id}`))).toEqual([]);
    expect(run.output).toBe(passingLogicOutput(spec!));
  });
  it("finds names", () => expect(namesOf(p("a && (b -> a)"))).toEqual(["a", "b"]));
});

describe("validation", () => {
  const errorsOf = (section: unknown) => readLogicSpec({ sections: [section] }).errors.join("\n");
  it("rejects exercises that can't be solved or aren't what they claim", () => {
    expect(errorsOf({ kind: "assign", instructions: "x", items: [{ prompt: "x", vars: { a: {} }, rules: [{ f: "a && !a" }] }] })).toMatch(/can't all hold/);
    expect(errorsOf({ kind: "assign", instructions: "x", items: [{ prompt: "x", vars: { a: {}, b: {} }, rules: [{ f: "a || b" }], unique: true }] })).toMatch(/3 solutions/);
    expect(errorsOf({ kind: "proof", instructions: "x", items: [{ premises: ["p"], goal: "q", solution: [{ f: "q", rule: "mp", refs: [1] }] }] })).toMatch(/line 2 of the solution/);
    expect(errorsOf({ kind: "formula", instructions: "x", items: [{ prompt: "x", answer: "!p || q", max: 1 }] })).toMatch(/uses 2 connectives/);
    expect(errorsOf({ kind: "bisect", instructions: "x", items: [{ prompt: "x", total: 16, budget: 3, unit: "a", good: "b", bad: "c" }] })).toMatch(/can't tell/);
    expect(errorsOf({ kind: "table", instructions: "x", columns: ["a"], rows: [["{{a/b}}"]] })).toMatch(/marked with/);
  });
});
