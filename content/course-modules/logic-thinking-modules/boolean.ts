import { js, lecture, module_, practice, quiz } from "./shared";

export const booleanAlgebra = module_("boolean-algebra-in-code", "Boolean algebra in code", [
  lecture("laws-of-boolean-algebra", "The laws of Boolean algebra"),
  lecture("simplifying-conditions", "De Morgan and simplifying conditions"),
  practice("simplifying-practice", "Practice: simplify it", [
    {
      kind: "match",
      instructions: "Which law is it?",
      pairs: [
        { left: "`p && (p || q)` → `p`", right: "absorption" },
        { left: "`(p && q) || (p && r)` → `p && (q || r)`", right: "distributivity" },
        { left: "`!(p || q)` → `!p && !q`", right: "De Morgan" },
        { left: "`p || !p` → `true`", right: "complement" },
        { left: "`p && true` → `p`", right: "identity" },
      ],
      extra: ["associativity"],
    },
    {
      kind: "formula",
      instructions: "Move the negation inwards: no `!` in front of a bracket, and no more connectives than allowed.",
      items: [
        { prompt: "Access is allowed when `owner || (editor && !locked)`. When is it denied?", names: { owner: "", editor: "", locked: "" }, start: "!(owner || (editor && !locked))", answer: "!owner && (!editor || locked)", max: 4 },
        { prompt: "Negate the range check without `!`.", names: { x: { range: [-5, 20] } }, start: "!(1 <= x && x <= 9)", answer: "x < 1 || x > 9", max: 1, ban: ["not"] },
      ],
    },
    {
      kind: "formula",
      instructions: "Simplify. The number of connectives (`!`, `&&`, `||`…) is limited.",
      items: [
        { prompt: "", start: "(a && b) || (a && !b)", answer: "a", max: 0, why: "What happens with b and without b doesn't depend on b." },
        { prompt: "", start: "a || (!a && b)", answer: "a || b", max: 1 },
        { prompt: "", start: "(admin || (admin && active)) && (active || !active)", answer: "admin", max: 0 },
        { prompt: "", start: "!(!a && !b) && !(a && b)", answer: "a ^ b", max: 1, why: "At least one, but not both." },
        { prompt: "", names: { age: { range: [0, 30] as [number, number] }, member: "", k: "" }, start: "!(age < 18 || !member) && (member || k)", answer: "age >= 18 && member", max: 1, why: "`k` never had any effect: that's worth a question to the author." },
        { prompt: "", start: "(a && b) || (a && c) || (b && !b)", answer: "a && (b || c)", max: 2 },
      ].map((x) => ({ ...x, prompt: "Simplify the condition." })),
    },
  ]),
  lecture("short-circuit", "Short-circuiting and truthiness"),
  lecture("flattening-conditions", "Guard clauses and flat code"),
  practice("conditions-practice", "Practice: conditions in real code", [
    {
      kind: "choice",
      instructions: "Think about the order of evaluation.",
      items: [
        { prompt: "Which conditions are safe when `user` may be `null`?", options: ["`user && user.active`", "`user.active && user`", "`!user || user.banned`", "`!user && user.banned`"], answer: [0, 2], why: "In the last one the right side runs exactly when `user` is missing." },
        { prompt: "What does this print?", code: 'const log = (x, r) => (console.log(x), r);\nlog("a", false) && log("b", true) || log("c", true);', options: ["a b c", "a c", "a b", "a"], answer: 1, why: "`a` is false, so `b` is skipped. The left side of `||` is false, so `c` runs." },
        { prompt: "A caller passes `retries: 0`. What is the value?", code: "const retries = options.retries || 3;", options: ["0", "3", "undefined"], answer: 1, why: "0 is falsy. Use `??`." },
        { prompt: "Which value is truthy in JavaScript?", options: ["`\"\"`", "`0`", "`[]`", "`NaN`"], answer: 2 },
      ],
    },
    {
      kind: "assign",
      instructions: "Is the refactoring safe? Find an input for which the old and the new condition differ.",
      items: [
        { prompt: "Old: `!(a && b)`. New: `!a && !b`.", vars: { a: {}, b: {} }, rules: [{ text: "The results differ.", f: "!(a && b) ^ (!a && !b)" }] },
        { prompt: "Old: `x > 0 && x < 100`. New: `!(x < 0 || x > 100)`.", vars: { x: { domain: [-10, 110] } }, rules: [{ text: "The results differ.", f: "(x > 0 && x < 100) != !(x < 0 || x > 100)" }], why: "The edges again: 0 and 100." },
        { prompt: "Old: `if (vip) { if (paid) ship(); } else wait();` New: `if (vip && paid) ship(); else wait();` When does the new code wait although the old one did nothing?", vars: { vip: {}, paid: {} }, rules: [{ text: "The new code calls `wait()` and the old one doesn't.", f: "!(vip && paid) && vip" }], unique: true },
      ],
    },
    {
      kind: "table",
      instructions: "What does every line know? The code uses guard clauses.",
      code: 'function price(order) {\n  if (!order) throw new Error("no order");      // 1\n  if (order.items.length === 0) return 0;       // 2\n  if (order.cancelled) throw new Error("…");    // 3\n  return total(order);                          // 4\n}',
      columns: ["When line … is reached", "the order exists", "it has items", "it isn't cancelled"],
      rows: [
        ["2", "{{*known/not known}}", "{{known/*not known}}", "{{known/*not known}}"],
        ["3", "{{*known/not known}}", "{{*known/not known}}", "{{known/*not known}}"],
        ["4", "{{*known/not known}}", "{{*known/not known}}", "{{*known/not known}}"],
      ],
    },
    {
      kind: "table",
      instructions: "The chain below was reordered by mistake. What does it return?",
      code: 'if (score >= 60) return "C";\nif (score >= 90) return "A";\nif (score >= 75) return "B";\nreturn "F";',
      columns: ["score", "returns", "should return"],
      rows: [
        ["95", "[[C]]", "[[A]]"],
        ["75", "[[C]]", "[[B]]"],
        ["59", "[[F]]", "[[F]]"],
      ],
      why: "Every branch silently includes the negation of the branches above it.",
    },
  ]),
  js({
    slug: "same-condition",
    title: "Practice: prove a refactoring with a truth table",
    starter: `// Returns all rows of a truth table with n variables: [[true, true], [true, false], ...]
function rows(n) {
  return [];
}

// Returns null if f and g agree in every row, otherwise the first row in which they differ
function difference(f, g, n) {
  return null;
}

console.log(JSON.stringify(rows(2)));
console.log(rows(5).length);
console.log(difference((a, b) => !(a && b), (a, b) => !a || !b, 2));
console.log(JSON.stringify(difference((a, b) => !(a && b), (a, b) => !a && !b, 2)));
console.log(JSON.stringify(difference((a, b, c) => a && (b || c), (a, b, c) => (a && b) || c, 3)));
console.log(difference((a, b, c) => (a && b) || (a && !b && c), (a, b, c) => a && (b || c), 3));
`,
    solution: `function rows(n) {
  return Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, j) => ((i >> (n - 1 - j)) & 1) === 0));
}

function difference(f, g, n) {
  return rows(n).find((r) => Boolean(f(...r)) !== Boolean(g(...r))) ?? null;
}

console.log(JSON.stringify(rows(2)));
console.log(rows(5).length);
console.log(difference((a, b) => !(a && b), (a, b) => !a || !b, 2));
console.log(JSON.stringify(difference((a, b) => !(a && b), (a, b) => !a && !b, 2)));
console.log(JSON.stringify(difference((a, b, c) => a && (b || c), (a, b, c) => (a && b) || c, 3)));
console.log(difference((a, b, c) => (a && b) || (a && !b && c), (a, b, c) => a && (b || c), 3));
`,
    expectedOutput: "[[true,true],[true,false],[false,true],[false,false]]\n32\nnull\n[true,false]\n[false,true,true]\nnull\n",
  }),
  lecture("three-valued-logic", "Unknown: three-valued logic and NULL"),
  practice("three-valued-practice", "Practice: true, false, unknown", [
    {
      kind: "table",
      instructions: "Combine the values the way SQL does. Ask yourself: could the missing value change the result?",
      columns: ["p", "q", "p AND q", "p OR q", "NOT q"],
      rows: [
        ["true", "unknown", "{{true/false/*unknown}}", "{{*true/false/unknown}}", "{{true/false/*unknown}}"],
        ["false", "unknown", "{{true/*false/unknown}}", "{{true/false/*unknown}}", "{{true/false/*unknown}}"],
        ["unknown", "false", "{{true/*false/unknown}}", "{{true/false/*unknown}}", "{{*true/false/unknown}}"],
        ["unknown", "unknown", "{{true/false/*unknown}}", "{{true/false/*unknown}}", "{{true/false/*unknown}}"],
      ],
    },
    {
      kind: "table",
      instructions: "Which rows does each query return? The column `assignee` of four tasks: `ann`, `bob`, `NULL`, `ann`.",
      columns: ["WHERE …", "rows returned"],
      rows: [
        ["`assignee = 'ann'`", "[[2|two]]"],
        ["`assignee <> 'ann'`", "[[1|one]]"],
        ["`assignee = NULL`", "[[0|none|zero|no]]"],
        ["`assignee IS NULL`", "[[1|one]]"],
        ["`assignee <> 'ann' OR assignee IS NULL`", "[[2|two]]"],
        ["`assignee NOT IN ('ann', NULL)`", "[[0|none|zero|no]]"],
      ],
      why: "WHERE keeps only rows for which the condition is true; unknown isn't enough.",
    },
    {
      kind: "choice",
      instructions: "Decide what “unknown” should do.",
      items: [
        { prompt: "The service that checks permissions doesn't answer. What is the safe default for “may the user delete this?”", options: ["Yes: don't annoy the user", "No: refuse and say why", "Whatever the last answer for any user was"], answer: 1 },
        { prompt: "`CHECK (price > 0)` and an insert with `price = NULL`. What happens?", options: ["The row is rejected", "The row is accepted", "The price becomes 0"], answer: 1, why: "CHECK refuses only what is false. Add NOT NULL." },
        { prompt: "Which tautology of ordinary logic fails for SQL conditions?", options: ["`p OR NOT p`", "`false AND p` is false", "`true OR p` is true"], answer: 0, why: "For NULL it's unknown, so `WHERE p` and `WHERE NOT p` together can miss rows." },
      ],
    },
  ]),
  quiz("boolean-quiz", "Quiz: Boolean algebra in code", [
    ["What is `!(a || !b)`?", "*`!a && b`", "`!a || b`", "`a && !b`", "`!a && !b`"],
    ["Simplify `p && (p || q)`.", "`p && q`", "*`p`", "`q`", "`p || q`"],
    ["Access is denied when the user isn't an admin or the page is locked. When is it allowed?", "When the user is an admin or the page isn't locked", "*When the user is an admin and the page isn't locked", "When the user isn't an admin and the page is locked"],
    ["In `a && b`, when is `b` evaluated?", "Always", "*Only when `a` is truthy", "Only when `a` is falsy", "It depends on the optimiser"],
    ["Which expression keeps `0` when the caller passes it?", "`n || 10`", "*`n ?? 10`", "`n ? n : 10`", "`!!n || 10`"],
    ["After the line `if (!list) return;` what can the code below rely on?", "The list isn't empty", "*The list exists", "The list is an array of the right type", "Nothing"],
    ["`if (a) { if (b) x(); } else y();` is rewritten as `if (a && b) x(); else y();`. In which case does the behaviour change?", "a true, b true", "*a true, b false", "a false, b true", "a false, b false"],
    ["A table has rows with `age` 15, 30 and NULL. How many rows does `WHERE NOT (age >= 18)` return?", "0", "*1", "2", "3"],
    ["Why can `x NOT IN (SELECT …)` return nothing at all?", "The subquery is executed first", "*The subquery contains a NULL ¦ The subquery contains a NULL, so the condition is never true", "NOT IN works only with numbers"],
    ["Which refactorings are always safe if `f` and `g` have no side effects and never throw? Choose all.", "*`f() && g()` → `g() && f()`", "*`!f() || !g()` → `!(f() && g())`", "`f() || g()` → `f() && g()`", "`!(f() || g())` → `!f() || !g()`"],
  ]),
]);
