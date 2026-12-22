import { lecture, module_, practice, quiz } from "./shared";

export const propositional = module_("propositional-logic", "Propositional logic", [
  lecture("connectives", "Not, and, or, xor"),
  lecture("truth-tables", "Truth tables"),
  practice("truth-tables-practice", "Practice: connectives and truth tables", [
    {
      kind: "formula",
      instructions: "Write the sentence as a formula.",
      items: [
        { prompt: "The report must be complete, not on hold, and either approved by the manager or overdue. When is it sent?", names: { complete: "the report is complete", approved: "the manager approved it", overdue: "the deadline has passed", hold: "it is on hold" }, answer: "complete && (approved || overdue) && !hold" },
        { prompt: "The service is slow but stable.", names: { slow: "", stable: "" }, answer: "slow && stable", why: "“But” is “and” with a sigh." },
        { prompt: "Neither the primary nor the replica answers.", names: { primary: "the primary answers", replica: "the replica answers" }, answer: "!primary && !replica" },
        { prompt: "Exactly one of the two locks is held.", names: { a: "lock A is held", b: "lock B is held" }, answer: "a ^ b" },
      ],
    },
    {
      kind: "truth-table",
      instructions: "Fill in the columns from left to right.",
      items: [
        { columns: ["p && q", "!(p && q)", "!p || !q"], why: "The last two columns are equal: that's one of De Morgan's laws." },
        { columns: ["p || q", "(p || q) && r", "q && r", "p || (q && r)"], why: "Brackets matter: compare the second column with the fourth." },
      ],
    },
    {
      kind: "assign",
      instructions: "Work backwards: find the only row in which the formula is false.",
      items: [
        { prompt: "`!(p && q) || r`", vars: { p: {}, q: {}, r: {} }, rules: [{ text: "The formula is false.", f: "!(!(p && q) || r)" }], unique: true, why: "An “or” is false only if both sides are: `p && q` is true and `r` is false." },
        { prompt: "`(a || b) || !(c && !a)`", vars: { a: {}, b: {}, c: {} }, rules: [{ text: "The formula is false.", f: "!((a || b) || !(c && !a))" }], unique: true },
      ],
    },
    {
      kind: "formula",
      instructions: "Write a formula that has exactly this table.",
      items: [{ prompt: "True only for (a, b, c) = (T, T, F) and (T, F, T); false in the other six rows.", names: { a: "", b: "", c: "" }, answer: "a && (b ^ c)", why: "The direct answer is `(a && b && !c) || (a && !b && c)`; then factor out `a`." }],
    },
  ]),
  lecture("implication", "If … then: implication and its relatives"),
  practice("implication-practice", "Practice: if, only if, unless", [
    {
      kind: "formula",
      instructions: "Translate. Use `->` for “if … then”.",
      items: [
        { prompt: "You can deploy only if the tests pass.", names: { deploy: "you can deploy", pass: "the tests pass" }, answer: "deploy -> pass", why: "“Only if” introduces the necessary condition." },
        { prompt: "The job runs unless it's paused. (Read it as a one-way rule.)", names: { runs: "the job runs", paused: "the job is paused" }, answer: "!paused -> runs" },
        { prompt: "A valid token is necessary for access.", names: { token: "the token is valid", access: "access is given" }, answer: "access -> token" },
        { prompt: "Being the owner is sufficient for access.", names: { owner: "is the owner", access: "access is given" }, answer: "owner -> access" },
        { prompt: "The badge is shown exactly when there are unread messages.", names: { badge: "the badge is shown", unread: "there are unread messages" }, answer: "badge <-> unread" },
        { prompt: "Express orders must have a phone number. This time without `->`: write it with `!`, `&&` and `||` only.", names: { express: "the order is express", phone: "it has a phone number" }, answer: "!express || phone", ban: ["imp", "iff", "xor"] },
      ],
    },
    {
      kind: "match",
      instructions: "The original statement: “If the disk is full, the write fails.” Match the relatives.",
      pairs: [
        { left: "converse", right: "If the write fails, the disk is full." },
        { left: "inverse", right: "If the disk isn't full, the write doesn't fail." },
        { left: "contrapositive", right: "If the write doesn't fail, the disk isn't full.", why: "The only one that is equivalent to the original." },
        { left: "negation", right: "The disk is full, and the write doesn't fail." },
      ],
      extra: ["The disk isn't full, and the write fails."],
    },
    {
      kind: "choice",
      instructions: "A rule can be broken only by its condition with the opposite of its conclusion. What must you check?",
      items: [
        { prompt: "Rule: if a request changes data, it must carry a CSRF token. You can look at one property of each request. Which of these requests need a closer look?", options: ["a request that changes data", "a request that only reads", "a request with a token", "a request without a token"], answer: [0, 3], why: "Only “changes data” with “no token” breaks the rule." },
        { prompt: "Rule: if a user is under 16, the parent's consent is stored. Whose records can break it?", options: ["a 14-year-old's", "a 30-year-old's", "a user's with consent", "a user's without consent"], answer: [0, 3] },
        { prompt: "“If the feature flag is off, the button is hidden.” The flag is on and the button is hidden. Is the rule broken?", options: ["Yes", "No"], answer: 1, why: "The condition is false, so the rule says nothing about this case." },
      ],
    },
    {
      kind: "truth-table",
      instructions: "Compare an implication with its relatives.",
      items: [{ given: ["p -> q"], columns: ["q -> p", "!p -> !q", "!q -> !p"], why: "The contrapositive has the same column as the original; the converse and the inverse agree with each other." }],
    },
  ]),
  lecture("equivalence-and-tautologies", "Equivalence, tautologies and contradictions"),
  practice("equivalence-practice", "Practice: always, never, sometimes", [
    {
      kind: "truth-table",
      instructions: "Fill in the columns and classify the last one.",
      items: [
        { columns: ["p && !p"], classify: true },
        { columns: ["p -> q", "q -> p", "(p -> q) || (q -> p)"], classify: true, why: "Strange but true: of any two statements, one implies the other in the logical sense. “→” isn't about causes." },
        { columns: ["p -> q", "(p -> q) && p", "((p -> q) && p) -> q"], classify: true, why: "This tautology is the rule modus ponens, which you'll meet in module 4." },
        { columns: ["p -> q", "(p -> q) && q", "((p -> q) && q) -> p"], classify: true, why: "One F is enough: this is the fallacy of affirming the consequent." },
      ],
    },
    {
      kind: "sort",
      instructions: "How often is each condition true? (`x` is an integer, `role` a string.)",
      groups: [
        { id: "always", label: "Always" },
        { id: "never", label: "Never" },
        { id: "some", label: "It depends" },
      ],
      items: [
        { text: '`role !== "admin" || role !== "editor"`', group: "always", why: "No value equals both." },
        { text: '`role === "admin" && role === "editor"`', group: "never" },
        { text: "`x < 18 && x > 65`", group: "never" },
        { text: "`x >= 0 || x < 10`", group: "always", why: "Together the two ranges cover every integer." },
        { text: "`!(x > 5) || x > 3`", group: "always", why: "It says `x > 5 -> x > 3`." },
        { text: "`x > 3 && x < 5`", group: "some", why: "True for 4." },
      ],
    },
    {
      kind: "assign",
      instructions: "Show that the two formulas aren't equivalent.",
      items: [
        { prompt: "`p && (q || r)` and `(p && q) || r`", vars: { p: {}, q: {}, r: {} }, rules: [{ text: "Their values differ.", f: "(p && (q || r)) ^ ((p && q) || r)" }] },
        { prompt: "`(p -> q) -> r` and `p -> (q -> r)`", vars: { p: {}, q: {}, r: {} }, rules: [{ text: "Their values differ.", f: "((p -> q) -> r) ^ (p -> (q -> r))" }], why: "Implication isn't associative: chains of arrows need brackets." },
      ],
    },
    {
      kind: "choice",
      instructions: "Stronger or weaker?",
      items: [
        { prompt: "Which claim is the strongest?", options: ["`x > 5`", "`x > 10 && even`", "`x > 10`", "`x > 5 || even`"], answer: 1, why: "It's true in the fewest cases, and the others follow from it." },
        { prompt: "“The bug is in our code or it isn't.” What does this tell the team?", options: ["That our code needs checking", "Nothing: it's true whatever happened", "That nobody knows"], answer: 1 },
      ],
    },
  ]),
  quiz("propositional-quiz", "Quiz: propositional logic", [
    ["When is `p || q` false?", "When p and q differ", "*Only when both are false", "When at least one is false", "Never"],
    ["What is the correct negation of `x < 5`?", "`x > 5`", "*`x >= 5`", "`-x < 5`", "`x != 5`"],
    ["How many rows does the truth table of a formula with 5 variables have?", "10", "25", "*32", "64"],
    ["“If it's a square, it's a rectangle.” Which statement is equivalent?", "If it's a rectangle, it's a square.", "If it isn't a square, it isn't a rectangle.", "*If it isn't a rectangle, it isn't a square."],
    ["“The order is confirmed only if the payment succeeds.” Which formula is it?", "pays → confirmed", "*confirmed → pays", "pays ↔ confirmed", "¬pays → confirmed"],
    ["What exactly contradicts “if you click Save, the data is stored”?", "You didn't click Save, and the data is stored", "If you click Save, the data isn't stored", "*You clicked Save, and the data isn't stored", "You didn't click Save, and the data isn't stored"],
    ["Which are equivalent to `p -> q`? Choose all.", "*`!p || q`", "`!q || p`", "*`!(p && !q)`", "`q -> p`"],
    ["What is wrong with `if (type !== \"a\" || type !== \"b\") reject();`?", "It rejects only when `type` is \"a\"", "*It always rejects", "It never rejects", "Nothing"],
    ["`true ^ true ^ true` is…", "*true, because an odd number of operands is true", "false, because more than one operand is true", "true, because all operands are equal"],
    ["A valid licence is necessary but not sufficient for driving. What follows?", "Whoever has a licence may drive", "*Whoever may drive has a licence", "Whoever may not drive has no licence"],
  ]),
]);
