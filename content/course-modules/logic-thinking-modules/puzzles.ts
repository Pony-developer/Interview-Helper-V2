import { js, lecture, module_, practice, quiz } from "./shared";

const KK: [string, string] = ["knight", "knave"];

const SAT_TAIL = `console.log(JSON.stringify(assign([[1, -2], [2, 3], [-1, -3], [-1]], 1)));
console.log(JSON.stringify(solve([[1, -2], [2, 3], [-1, -3]])));
console.log(solve([[1], [-1]]));
console.log(JSON.stringify(atMostOne([1, 2, 3])));

// app needs ui; ui 2 needs core 2; ui 1 needs core 1 or 2; only one version of each. legacy needs core 1.
const [u1, u2, c1, c2] = [1, 2, 3, 4];
const packages = [[u1, u2], ...atMostOne([u1, u2]), ...atMostOne([c1, c2]), [-u2, c2], [-u1, c1, c2]];
console.log(JSON.stringify(solve([...packages, [c1]])));
console.log(solve([...packages, [c1], [u2]]));

// 3 pigeons, 2 holes: variable 2 * p + h (p = 0..2, h = 1..2)
const pigeons = [0, 1, 2].map((p) => [2 * p + 1, 2 * p + 2]);
const holes = [1, 2].flatMap((h) => atMostOne([h, 2 + h, 4 + h]));
console.log(solve([...pigeons, ...holes]) === null ? "3 pigeons don't fit into 2 holes" : "they fit");
`;

export const puzzles = module_("deductive-puzzles", "Deductive puzzles", [
  lecture("knights-and-knaves", "Knights and knaves"),
  practice("knights-practice", "Practice: who is lying?", [
    {
      kind: "assign",
      instructions: "Knights always tell the truth, knaves always lie. Who is who?",
      items: [
        {
          prompt: "Two islanders, A and B.",
          vars: { A: {}, B: {} },
          labels: KK,
          rules: [{ text: "A: “At least one of us is a knave.”", f: "A <-> (!A || !B)" }],
          unique: true,
          why: "If A were a knave, the sentence would be true. So A is a knight, and then somebody is a knave: B.",
        },
        {
          prompt: "A and B again, another pair.",
          vars: { A: {}, B: {} },
          labels: KK,
          rules: [{ text: "A: “B is a knave.”", f: "A <-> !B" }, { text: "B: “We are both knights.”", f: "B <-> (A && B)" }],
          unique: true,
        },
        {
          prompt: "Three islanders. C is silent.",
          vars: { A: {}, B: {}, C: {} },
          labels: KK,
          rules: [{ text: "A: “All three of us are knaves.”", f: "A <-> (!A && !B && !C)" }, { text: "B: “Exactly one of us is a knight.”", f: "B <-> ((A && !B && !C) || (!A && B && !C) || (!A && !B && C))" }],
          unique: true,
          why: "A can't be a knight, so there's a knight among B and C. If B lied, C would be the only one, and B's sentence would be true.",
        },
        {
          prompt: "Mind the arrow.",
          vars: { A: {}, B: {}, C: {} },
          labels: KK,
          rules: [{ text: "A: “If I'm a knight, then B is a knight.”", f: "A <-> (A -> B)" }, { text: "B: “C is a knave.”", f: "B <-> !C" }],
          unique: true,
          why: "A lying “if” would need a true condition, and a knave's condition is false.",
        },
        {
          prompt: "Three services report about each other. A knight's reports are always right, a knave's always wrong.",
          vars: { A: {}, B: {}, C: {} },
          labels: ["reliable", "broken"],
          rules: [{ text: "A: “B and C are in the same condition.”", f: "A <-> (B <-> C)" }, { text: "B: “A is broken.”", f: "B <-> !A" }, { text: "C: “B is broken, or A is reliable.”", f: "C <-> (!B || A)" }],
          unique: true,
        },
      ],
    },
    {
      kind: "assign",
      instructions: "Another classic: signs, only some of which are true.",
      items: [
        {
          prompt: "The bug is in exactly one of the modules 1, 2, 3. Each module has a note. **Exactly one** note is true. Where is the bug?",
          vars: { bug: { label: "module number", domain: [1, 3] } },
          rules: [
            { text: "Note on module 1: “The bug is here.” Note on module 2: “The bug isn't here.” Note on module 3: “The bug isn't in module 1.” Exactly one of them is true.", f: "(bug == 1 && !(bug != 2) && !(bug != 1)) || (!(bug == 1) && bug != 2 && !(bug != 1)) || (!(bug == 1) && !(bug != 2) && bug != 1)" },
          ],
          unique: true,
          why: "Try the three cases: for 1 and for 3, two notes are true; for 2, only the last one.",
        },
      ],
    },
    {
      kind: "choice",
      instructions: "Think about what can be said at all.",
      items: [
        { prompt: "Which sentence can no islander say?", options: ["“I'm a knight.”", "“I'm a knave.”", "“You are a knave.”"], answer: 1 },
        { prompt: "A says: “B and I are of the same kind.” What do you know?", options: ["A is a knight", "B is a knight", "B is a knave", "Nothing"], answer: 1, why: "A ↔ (A ↔ B) is equivalent to B." },
        { prompt: "A knave says: “B and C are knights.” What is certain?", options: ["B and C are both knaves", "At least one of B and C is a knave", "Exactly one of B and C is a knave"], answer: 1 },
      ],
    },
  ]),
  lecture("logic-grids", "Logic grids"),
  practice("grid-practice", "Practice: logic grids", [
    {
      kind: "grid",
      instructions: "Who is responsible for which service, and on which day did it fail?",
      story: "Last week four services failed, one a day from Monday to Thursday. Each has a different owner.",
      categories: [
        { id: "person", label: "Owner", items: ["Ann", "Ben", "Cleo", "Dan"] },
        { id: "service", label: "Service", items: ["auth", "billing", "search", "mail"] },
        { id: "day", label: "Day", items: ["Mon", "Tue", "Wed", "Thu"] },
      ],
      clues: [
        { text: "The mail service failed on Monday.", rule: "mail = Mon" },
        { text: "Ann, who has nothing to do with auth, had her failure on Tuesday.", rule: "Ann = Tue & Ann != auth" },
        { text: "Billing failed on Monday or on Wednesday.", rule: "billing = Mon | billing = Wed" },
        { text: "Cleo doesn't look after billing, and her service didn't fail on Thursday.", rule: "Cleo != billing & Cleo != Thu" },
        { text: "Dan isn't responsible for auth.", rule: "Dan != auth" },
      ],
      why: "Mail has Monday, so billing has Wednesday. Ann (Tuesday) can only have search. Cleo has neither Tuesday, Thursday nor billing (Wednesday): Monday, mail. Dan isn't auth, so he has billing.",
    },
    {
      kind: "grid",
      instructions: "Four talks, one after another. Who spoke when, and about what?",
      categories: [
        { id: "slot", label: "Slot", items: ["1st", "2nd", "3rd", "4th"] },
        { id: "who", label: "Speaker", items: ["Ira", "Max", "Olha", "Leo"] },
        { id: "topic", label: "Topic", items: ["Testing", "Git", "SQL", "Rust"] },
      ],
      clues: [
        { text: "The Git talk came directly after the Testing talk.", rule: "Testing << Git" },
        { text: "Olha spoke directly before the Rust talk.", rule: "Olha << Rust" },
        { text: "Max spoke before Olha.", rule: "Max < Olha" },
        { text: "Ira spoke before Max.", rule: "Ira < Max" },
        { text: "The SQL talk wasn't the first.", rule: "SQL != 1st" },
      ],
      why: "Ira, Max, Olha in this order, and somebody (the Rust talk) after Olha: so Olha is 3rd and Leo 4th with Rust. Testing and Git are neighbours: 1–2 or 2–3; SQL isn't first, so 1–2.",
    },
  ]),
  practice("hard-grid-practice", "Practice: a harder grid", [
    {
      kind: "grid",
      instructions: "Five teams work on five floors. Each has a favourite drink and a programming language.",
      story: "The 1st floor is at the bottom. “Directly above” means on the next floor up.",
      categories: [
        { id: "floor", label: "Floor", items: ["1st", "2nd", "3rd", "4th", "5th"] },
        { id: "team", label: "Team", items: ["Core", "Web", "Data", "Ops", "QA"] },
        { id: "drink", label: "Drink", items: ["coffee", "tea", "water", "juice", "cocoa"] },
        { id: "lang", label: "Language", items: ["Go", "Rust", "Java", "Ruby", "Zig"] },
      ],
      clues: [
        { text: "The Core team uses Rust.", rule: "Core = Rust" },
        { text: "The Web team drinks coffee.", rule: "Web = coffee" },
        { text: "Water is drunk on the 3rd floor.", rule: "3rd = water" },
        { text: "The Ruby programmers work directly above the Go programmers.", rule: "Go << Ruby" },
        { text: "The QA team drinks juice.", rule: "QA = juice" },
        { text: "The coffee drinkers work directly above the tea drinkers.", rule: "tea << coffee" },
        { text: "The Zig programmers work directly above the Java programmers.", rule: "Java << Zig" },
        { text: "The Ops team works on a lower floor than the Core team.", rule: "Ops < Core" },
        { text: "Whoever uses Zig drinks cocoa.", rule: "cocoa = Zig" },
        { text: "The Core team works on a lower floor than the Zig programmers.", rule: "Core < Zig" },
      ],
    },
  ], 10),
  lecture("constraint-propagation", "Constraints and propagation"),
  lecture("sat-solving", "SAT: one tool for many problems"),
  practice("propagation-practice", "Practice: constraints and clauses", [
    {
      kind: "table",
      instructions: "x, y, z ∈ {1, 2, 3, 4}, with x < y and y < z, and z ≠ 4. Shrink the domains step by step. Write the remaining values like this: `1 2 3`.",
      columns: ["step", "x", "y", "z"],
      rows: [
        ["start", "1 2 3 4", "1 2 3 4", "1 2 3 4"],
        ["z ≠ 4", "1 2 3 4", "1 2 3 4", "[[1 2 3|1,2,3|1, 2, 3]]"],
        ["y < z", "1 2 3 4", "[[1 2|1,2|1, 2]]", "[[2 3|2,3|2, 3]]"],
        ["x < y", "[[1]]", "[[2]]", "2 3"],
        ["y < z again", "1", "2", "[[3]]"],
      ],
      why: "Every value without a partner disappears. No trying was needed.",
    },
    {
      kind: "assign",
      instructions: "Four queens on a 4 × 4 board. The model has one variable per row: the column of its queen. No two queens may share a column or a diagonal.",
      items: [
        {
          prompt: "Place the queens.",
          vars: { r1: { label: "row 1", domain: [1, 4] }, r2: { label: "row 2", domain: [1, 4] }, r3: { label: "row 3", domain: [1, 4] }, r4: { label: "row 4", domain: [1, 4] } },
          rules: [
            { text: "All columns are different.", f: "r1 != r2 && r1 != r3 && r1 != r4 && r2 != r3 && r2 != r4 && r3 != r4" },
            { text: "Queens in neighbouring rows aren't on a diagonal.", f: "r1 != r2 + 1 && r1 != r2 - 1 && r2 != r3 + 1 && r2 != r3 - 1 && r3 != r4 + 1 && r3 != r4 - 1" },
            { text: "The same for rows with a distance of 2.", f: "r1 != r3 + 2 && r1 != r3 - 2 && r2 != r4 + 2 && r2 != r4 - 2" },
            { text: "The same for rows 1 and 4.", f: "r1 != r4 + 3 && r1 != r4 - 3" },
          ],
          live: true,
          why: "2 4 1 3 and its mirror image 3 1 4 2 are the only solutions. A queen in the corner of the first row leads to a contradiction quickly.",
        },
      ],
    },
    {
      kind: "formula",
      instructions: "Write each rule as one clause: only `||`, and `!` directly in front of a variable.",
      items: [
        { prompt: "If `app` is installed, then `ui1` or `ui2` is installed.", names: { app: "", ui1: "", ui2: "" }, answer: "!app || ui1 || ui2", ban: ["and", "imp", "iff", "xor"] },
        { prompt: "`v1` and `v2` can't both be installed.", names: { v1: "", v2: "" }, answer: "!v1 || !v2", ban: ["and", "imp", "iff", "xor"] },
        { prompt: "If `a` and `b` are installed, so is `c`.", names: { a: "", b: "", c: "" }, answer: "!a || !b || c", ban: ["and", "imp", "iff", "xor"] },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "A solver must choose the next variable. Which one?", options: ["The one with the most possibilities left", "The one with the fewest possibilities left", "The first one in the list"], answer: 1 },
        { prompt: "How do you use a SAT solver to prove that conditions P and Q are equivalent?", options: ["Ask for values with P and Q both true", "Ask for values with P ⊕ Q; if there are none, they're equivalent", "Ask for values with P ↔ Q; if there are some, they're equivalent"], answer: 1 },
        { prompt: "The planning tool says “no solution”. What helps the client most?", options: ["“It can't be done.”", "The smallest group of rules that contradict each other", "A list of all rules"], answer: 1 },
      ],
    },
  ]),
  js({
    slug: "tiny-sat-solver",
    title: "Practice: a tiny SAT solver",
    starter: `function assign(clauses, literal) {
  return clauses;
}

function solve(clauses) {
  return null;
}

function atMostOne(vars) {
  return [];
}

${SAT_TAIL}`,
    solution: `function assign(clauses, literal) {
  return clauses.filter((c) => !c.includes(literal)).map((c) => c.filter((x) => x !== -literal));
}

function solve(clauses) {
  if (clauses.length === 0) return [];
  if (clauses.some((c) => c.length === 0)) return null;
  const unit = clauses.find((c) => c.length === 1);
  const literal = (unit ?? clauses[0])[0];
  for (const l of unit ? [literal] : [literal, -literal]) {
    const rest = solve(assign(clauses, l));
    if (rest) return [l, ...rest].sort((a, b) => Math.abs(a) - Math.abs(b));
  }
  return null;
}

function atMostOne(vars) {
  return vars.flatMap((a, i) => vars.slice(i + 1).map((b) => [-a, -b]));
}

${SAT_TAIL}`,
    expectedOutput: "[[2,3],[-3],[]]\n[1,2,-3]\nnull\n[[-1,-2],[-1,-3],[-2,-3]]\n[1,-2,3,-4]\nnull\n3 pigeons don't fit into 2 holes\n",
  }),
  quiz("puzzles-quiz", "Quiz: deductive puzzles", [
    ["A knight or knave says S. Which formula describes this?", "A → S", "A ∧ S", "*A ↔ S", "S → A"],
    ["A says: “B is a knave.” What follows for certain?", "B is a knave", "*A and B are of different kinds", "A is a knight", "A and B are both knaves"],
    ["Both cases, “A is a knight” and “A is a knave”, lead to “C is a knave”. What have you proved?", "*C is a knave", "Nothing, as A is unknown", "The puzzle has no solution"],
    ["In a logic grid you know: Rust = Tuesday, and Bob ≠ Tuesday. What follows?", "Bob = Rust", "*Bob ≠ Rust", "Nothing yet"],
    ["“Ann spoke before the designer.” What does the clue also tell you? Choose all.", "*Ann isn't the designer", "*Ann wasn't last", "*The designer wasn't first", "Ann was first"],
    ["You make an assumption in a grid, and it leads to a contradiction. What do you know?", "The puzzle is broken", "*The assumption is false ¦ The assumption is false; everything derived from it must be undone", "The last step was wrong"],
    ["Which clause means “if a, then b”?", "a ∨ ¬b", "*¬a ∨ b", "¬a ∨ ¬b"],
    ["The domain of a variable becomes empty during propagation. What does it mean?", "The variable may have any value", "The problem is solved", "*The choices so far lead nowhere ¦ The choices made so far can't be extended to a solution"],
    ["How can you prove F with a SAT solver?", "Show that F is satisfiable", "*Show that ¬F is unsatisfiable", "Show that ¬F is satisfiable"],
    ["Why model eight queens with one variable per row and not one per square?", "It needs less code", "*Many illegal positions vanish ¦ Whole groups of illegal positions can't even be expressed", "Only then does a solution exist"],
  ]),
]);
