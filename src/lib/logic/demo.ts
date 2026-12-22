import type { LogicSpecInput } from "./spec";

/** One short section of every playground: the development page (/dev/logic), tests and new sections in the editor. */
export const logicDemo: LogicSpecInput = {
  sections: [
    { id: "table", kind: "truth-table", instructions: "Fill in the columns, then classify the last one.", items: [{ given: ["!p"], columns: ["!p || q", "(p -> q) <-> (!p || q)"], classify: true, why: "`p -> q` and `!p || q` agree in every row." }] },
    {
      id: "formula",
      kind: "formula",
      instructions: "Write the condition.",
      items: [
        { prompt: "Admins may delete a post, and so may its author, unless the post is locked.", names: { admin: "the user is an admin", author: "the user wrote the post", locked: "the post is locked" }, answer: "(admin || author) && !locked" },
        { prompt: "Simplify the condition: at most one connective.", names: { age: { means: "a whole number of years", range: [0, 30] }, member: "has a membership" }, start: "!(age < 18 || !member)", answer: "age >= 18 && member", max: 1 },
        { prompt: "Every service has an owner.", answer: "all s: service(s) -> some p: owns(p, s)", names: { "service(x)": "x is a service", "owns(x, y)": "x owns y" } },
      ],
    },
    {
      id: "assign",
      kind: "assign",
      instructions: "Choose the values.",
      items: [
        { prompt: "Show that “if it rains, the street is wet; the street is wet; so it rains” is invalid.", vars: { rain: { label: "it rains" }, wet: { label: "the street is wet" } }, rules: [{ text: "If it rains, the street is wet.", f: "rain -> wet" }, { text: "The street is wet.", f: "wet" }, { text: "The conclusion is false: it doesn't rain.", f: "!rain" }], live: true },
        { prompt: "A says: “We are both knaves.” Who is who?", vars: { A: {}, B: {} }, labels: ["knight", "knave"], rules: [{ text: "A: “We are both knaves.”", f: "A <-> (!A && !B)" }], unique: true },
        { prompt: "Find an input for which the two conditions differ.", vars: { x: { domain: [0, 20] } }, rules: [{ f: "(x > 10) != (x >= 10)" }], unique: true },
      ],
    },
    {
      id: "proof",
      kind: "proof",
      instructions: "Prove the conclusion.",
      items: [
        {
          prompt: "The build is green or it is rolled back. If it is deployed, it isn't rolled back. It is deployed. So it is green.",
          premises: ["G || R", "D -> !R", "D"],
          goal: "G",
          solution: [{ f: "!R", rule: "mp", refs: [2, 3] }, { f: "G", rule: "ds", refs: [1, 4] }],
        },
      ],
    },
    {
      id: "world",
      kind: "world",
      instructions: "Change the world until every statement has the value it needs.",
      items: [
        {
          prompt: "Everyone is reviewed by somebody, but nobody reviews everyone.",
          objects: ["ann", "bob"],
          rels: { reviews: "reviews" },
          statements: [{ f: "all y: some x: reviews(x, y)", text: "Everyone is reviewed by somebody.", want: true }, { f: "some x: all y: reviews(x, y)", text: "Somebody reviews everyone.", want: false }],
          live: true,
          solution: { reviews: ["ann>bob", "bob>ann"] },
        },
      ],
    },
    { id: "venn", kind: "venn", instructions: "Shade the set.", items: [{ prompt: "Active users who are admins but not testers", sets: ["Active", "Admin", "Tester"], expr: "Active && Admin && !Tester" }] },
    {
      id: "grid",
      kind: "grid",
      instructions: "Who writes what, and on which day?",
      categories: [
        { id: "person", label: "Person", items: ["Ann", "Bob", "Cat"] },
        { id: "lang", label: "Language", items: ["Go", "Rust", "Zig"] },
        { id: "day", label: "Day", items: ["Mon", "Tue", "Wed"] },
      ],
      clues: [
        { text: "Ann doesn't write Go, and she works on Monday.", rule: "Ann != Go & Ann = Mon" },
        { text: "The Rust programmer works on Tuesday.", rule: "Rust = Tue" },
        { text: "Bob doesn't work on Tuesday.", rule: "Bob != Tue" },
      ],
    },
    { id: "order", kind: "order", instructions: "Put the lines in order. One doesn't belong.", items: [{ code: true, lines: ["let lo = 0, hi = n;", "while (lo < hi) {", "  const mid = (lo + hi) >> 1;", "  if (ok(mid)) hi = mid; else lo = mid + 1;", "}"], extra: ["  lo = 0;"] }] },
    { id: "trace", kind: "table", instructions: "Trace the loop.", code: "let s = 0;\nfor (let i = 1; i <= 2; i++) s += i;", columns: ["i", "s after the step", "again?"], rows: [["1", "[[1]]", "{{*yes/no}}"], ["2", "[[3]]", "{{yes/*no}}"]] },
    { id: "answer", kind: "answer", instructions: "Answer briefly.", items: [{ prompt: "How many rows has a truth table with 4 variables?", answers: ["16"] }, { prompt: "About how many seconds are there in a day?", range: [80000, 100000], unit: "seconds", why: "24 · 60 · 60 = 86,400." }] },
    { id: "choice", kind: "choice", instructions: "Choose. Some questions have several right answers.", items: [{ prompt: "Which are equivalent to `p -> q`?", options: ["`!p || q`", "`q -> p`", "`!q -> !p`"], answer: [0, 2], why: "The second one is the converse." }, { prompt: "Is `p && !p` ever true?", options: ["Yes", "No"], answer: 1 }] },
    { id: "sort", kind: "sort", instructions: "Statement or not?", groups: [{ id: "yes", label: "A statement" }, { id: "no", label: "Not a statement" }], items: [{ text: "7 is even.", group: "yes" }, { text: "Close the door!", group: "no" }] },
    { id: "match", kind: "match", instructions: "Match the names with the forms.", pairs: [{ left: "converse", right: "q → p" }, { left: "contrapositive", right: "¬q → ¬p" }], extra: ["p → ¬q"] },
    { id: "bisect", kind: "bisect", instructions: "Find the first bad commit.", items: [{ prompt: "16 commits, 4 tests.", total: 16, budget: 4, unit: "commit", good: "passes", bad: "fails" }] },
    { id: "probe", kind: "probe", instructions: "Discover the rule.", items: [{ prompt: "Three numbers fit a rule. 2, 4, 6 does.", vars: ["a", "b", "c"], range: [-20, 100], rule: "a < b && b < c", first: [2, 4, 6], options: ["Even numbers", "Each is 2 more than the one before", "Increasing numbers"], answer: 2, minNo: 1 }] },
  ],
};
