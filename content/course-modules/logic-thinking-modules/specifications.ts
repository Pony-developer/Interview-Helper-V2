import { js, lecture, module_, practice, quiz } from "./shared";

export const specifications = module_("specifications", "Specifications without gaps", [
  lecture("decision-tables", "Decision tables"),
  practice("decision-table-practice", "Practice: decision tables", [
    {
      kind: "table",
      instructions: "**Returns.** Defective items are always refunded in full. Otherwise: within 14 days the customer gets 100%, or 80% if the item was opened; after 14 days, nothing. Fill in the refund in percent.",
      columns: ["within 14 days", "opened", "defective", "refund, %"],
      rows: [
        ["yes", "yes", "yes", "[[100]]"],
        ["yes", "yes", "no", "[[80]]"],
        ["yes", "no", "yes", "[[100]]"],
        ["yes", "no", "no", "[[100]]"],
        ["no", "yes", "yes", "[[100]]"],
        ["no", "yes", "no", "[[0]]"],
        ["no", "no", "yes", "[[100]]"],
        ["no", "no", "no", "[[0]]"],
      ],
    },
    {
      kind: "table",
      instructions: "Now merge the rows. A dash means that the condition doesn't matter. How many of the 8 combinations does each row cover?",
      columns: ["within 14 days", "opened", "defective", "refund, %", "covers"],
      rows: [
        ["–", "–", "yes", "[[100]]", "[[4]]"],
        ["no", "–", "no", "[[0]]", "[[2]]"],
        ["yes", "yes", "no", "[[80]]", "[[1]]"],
        ["yes", "no", "no", "[[100]]", "[[1]]"],
      ],
      why: "4 + 2 + 1 + 1 = 8: the table is complete, and no combination is covered twice.",
    },
    {
      kind: "formula",
      instructions: "Turn the table into code: write a condition with as few connectives as you can.",
      items: [
        { prompt: "When does the customer get at least something back?", names: { within: "within 14 days", opened: "the item was opened", defective: "the item is defective" }, answer: "within || defective", max: 1 },
        { prompt: "When exactly 80%?", names: { within: "within 14 days", opened: "the item was opened", defective: "the item is defective" }, answer: "within && opened && !defective", max: 3 },
      ],
    },
    {
      kind: "assign",
      instructions: "The specification contradicts itself. Find a customer for whom two rules give different answers.",
      items: [
        {
          prompt: "Rule 1: VIP customers get a 20% discount. Rule 2: orders under $20 get no discount. Rule 3: everybody else gets 5%.",
          vars: { vip: { label: "a VIP" }, total: { label: "the order, $", domain: [1, 60] } },
          rules: [{ text: "Rule 1 applies.", f: "vip" }, { text: "Rule 2 applies.", f: "total < 20" }],
          live: true,
        },
        {
          prompt: "Rule 1: up to 10 users the plan is free. Rule 2: teams with more than 10 and fewer than 50 users pay $20. Rule 3: teams with more than 50 users pay $50. Which team size has no price?",
          vars: { users: { label: "users", domain: [1, 100] } },
          rules: [{ text: "None of the rules applies.", f: "!(users <= 10) && !(users > 10 && users < 50) && !(users > 50)" }],
          unique: true,
        },
      ],
    },
  ]),
  lecture("boundaries", "Boundaries and equivalence classes"),
  practice("boundaries-practice", "Practice: the inputs that matter", [
    {
      kind: "table",
      instructions: "Tickets: under 7 free, 7–17 half price, 18–64 full price, 65 and over half price. Ages below 0 are an error. What is expected at the borders?",
      columns: ["age", "expected"],
      rows: [
        ["-1", "{{*error/free/half/full}}"],
        ["0", "{{error/*free/half/full}}"],
        ["6", "{{error/*free/half/full}}"],
        ["7", "{{error/free/*half/full}}"],
        ["17", "{{error/free/*half/full}}"],
        ["18", "{{error/free/half/*full}}"],
        ["64", "{{error/free/half/*full}}"],
        ["65", "{{error/free/*half/full}}"],
      ],
    },
    {
      kind: "assign",
      instructions: "Find an input that separates the two versions.",
      items: [
        { prompt: "`age > 17` was changed to `age >= 17`.", vars: { age: { domain: [0, 120] } }, rules: [{ text: "The results differ.", f: "(age > 17) != (age >= 17)" }], unique: true },
        { prompt: "“Odd” was written as `n % 2 === 1`. The right version is `n % 2 !== 0`.", vars: { n: { domain: [-9, 9] } }, rules: [{ text: "The results differ.", f: "(n % 2 == 1) != (n % 2 != 0)" }], why: "In JavaScript, C#, Java and Go the remainder of a negative number is negative (or 0)." },
        { prompt: "“The ranges [a, b] and [c, d] overlap.” Somebody wrote: a is in [c, d], or b is in [c, d]. The right condition is `a <= d && c <= b`.", vars: { a: { domain: [0, 5] }, b: { domain: [0, 5] }, c: { domain: [0, 5] }, d: { domain: [0, 5] } }, rules: [{ text: "Both are ranges: a ≤ b and c ≤ d.", f: "a <= b && c <= d" }, { text: "The two conditions disagree.", f: "((c <= a && a <= d) || (c <= b && b <= d)) != (a <= d && c <= b)" }], why: "The first range contains the second one entirely." },
      ],
    },
    {
      kind: "answer",
      instructions: "Count the tests.",
      items: [
        { prompt: "A field accepts whole numbers from 1 to 99. How many values do you need to test both sides of both borders?", answers: ["4"], why: "0, 1, 99, 100." },
        { prompt: "Three independent inputs with 4 classes each. How many tests for all combinations?", answers: ["64"] },
        { prompt: "How many days does the half-open range [1 March, 1 April) contain?", answers: ["31"] },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "Somebody changes `<` to `<=` in the code, and all tests stay green. What does that show?", options: ["The change is harmless", "No test looks at that border", "The tests are too slow"], answer: 1 },
        { prompt: "Which query gets all orders of January, with none lost and none counted twice?", options: ["`created_at BETWEEN '2027-01-01' AND '2027-01-31'`", "`created_at >= '2027-01-01' AND created_at < '2027-02-01'`", "`created_at > '2027-01-01' AND created_at < '2027-01-31'`", "`created_at >= '2027-01-01' AND created_at <= '2027-02-01'`"], answer: 1 },
      ],
    },
  ]),
  lecture("state-machines", "State machines"),
  practice("state-machine-practice", "Practice: the cells the diagram forgot", [
    {
      kind: "table",
      instructions: "A download manager: `start` begins a download, `pause` interrupts a running one, `resume` continues a paused one, `done` arrives when a running download is complete. An event that makes no sense leaves the state as it is. Fill in the **next state**.",
      columns: ["state", "start", "pause", "resume", "done"],
      rows: [
        ["idle", "{{idle/*running/paused/finished}}", "{{*idle/running/paused/finished}}", "{{*idle/running/paused/finished}}", "{{*idle/running/paused/finished}}"],
        ["running", "{{idle/*running/paused/finished}}", "{{idle/running/*paused/finished}}", "{{idle/*running/paused/finished}}", "{{idle/running/paused/*finished}}"],
        ["paused", "{{idle/running/*paused/finished}}", "{{idle/running/*paused/finished}}", "{{idle/*running/paused/finished}}", "{{idle/running/*paused/finished}}"],
      ],
    },
    {
      kind: "table",
      instructions: "The same machine. In which state is it after each sequence, starting from `idle`?",
      columns: ["events", "state"],
      rows: [
        ["start, pause, resume, done", "{{idle/running/paused/*finished}}"],
        ["pause, start, start", "{{idle/*running/paused/finished}}"],
        ["start, pause, done", "{{idle/running/*paused/finished}}"],
        ["resume, done", "{{*idle/running/paused/finished}}"],
      ],
      why: "The third line is a real problem: the last bytes arrive just as the user pauses. Is ignoring `done` right? That's a question the diagram would never have asked.",
    },
    {
      kind: "choice",
      instructions: "Check the machine.",
      items: [
        { prompt: "A payment has the states `new`, `waiting`, `paid`. From `waiting` it goes to `paid` when the bank answers. What's missing?", options: ["A start state", "A way out of `waiting` if the bank never answers", "A second final state for tests"], answer: 1 },
        { prompt: "An order is stored as three booleans: `paid`, `shipped`, `cancelled`. How many of the 8 combinations are sensible in the machine of the lecture (new, paid, shipped, cancelled)?", options: ["3", "4", "6", "8"], answer: 1 },
        { prompt: "Two independent machines with 6 and 5 states are merged into one. How many states can it have?", options: ["11", "30", "56"], answer: 1 },
      ],
    },
  ]),
  js({
    slug: "order-machine",
    title: "Practice: check a state machine by program",
    starter: `function run(machine, start, events) {
  return start;
}

function reachable(machine, start) {
  return [start];
}

function traps(machine, start, finals) {
  return [];
}

function path(machine, start, goal) {
  return null;
}

const order = {
  new: { pay: "paid", cancel: "cancelled" },
  paid: { ship: "shipped", cancel: "refunding" },
  refunding: { retry: "refunding" },
  shipped: {},
  cancelled: {},
  archived: { restore: "new" },
};

console.log(run(order, "new", ["pay", "ship"]), run(order, "new", ["ship", "pay", "pay"]), run(order, "new", []));
console.log(reachable(order, "new").join(" "));
console.log(traps(order, "new", ["shipped", "cancelled"]).join(" "));
console.log(JSON.stringify(path(order, "new", "shipped")), JSON.stringify(path(order, "archived", "refunding")), path(order, "shipped", "new"));

const { paid, ...withoutPaid } = order;
withoutPaid.new = { cancel: "cancelled" };
console.log(reachable(withoutPaid, "new").includes("shipped") ? "shipped without paying!" : "safe");
`,
    solution: `function run(machine, start, events) {
  return events.reduce((state, e) => machine[state][e] ?? state, start);
}

function search(machine, start) {
  const paths = new Map([[start, []]]);
  const queue = [start];
  while (queue.length) {
    const state = queue.shift();
    for (const [event, next] of Object.entries(machine[state])) {
      if (!paths.has(next)) {
        paths.set(next, [...paths.get(state), event]);
        queue.push(next);
      }
    }
  }
  return paths;
}

const reachable = (machine, start) => [...search(machine, start).keys()].sort();
const traps = (machine, start, finals) => reachable(machine, start).filter((s) => !reachable(machine, s).some((r) => finals.includes(r)));
const path = (machine, start, goal) => search(machine, start).get(goal) ?? null;

const order = {
  new: { pay: "paid", cancel: "cancelled" },
  paid: { ship: "shipped", cancel: "refunding" },
  refunding: { retry: "refunding" },
  shipped: {},
  cancelled: {},
  archived: { restore: "new" },
};

console.log(run(order, "new", ["pay", "ship"]), run(order, "new", ["ship", "pay", "pay"]), run(order, "new", []));
console.log(reachable(order, "new").join(" "));
console.log(traps(order, "new", ["shipped", "cancelled"]).join(" "));
console.log(JSON.stringify(path(order, "new", "shipped")), JSON.stringify(path(order, "archived", "refunding")), path(order, "shipped", "new"));

const { paid, ...withoutPaid } = order;
withoutPaid.new = { cancel: "cancelled" };
console.log(reachable(withoutPaid, "new").includes("shipped") ? "shipped without paying!" : "safe");
`,
    expectedOutput: "shipped paid new\ncancelled new paid refunding shipped\nrefunding\n[\"pay\",\"ship\"] [\"restore\",\"pay\",\"cancel\"] null\nsafe\n",
  }),
  lecture("illegal-states", "Make illegal states unrepresentable"),
  practice("states-and-types-practice", "Practice: count the states", [
    {
      kind: "answer",
      instructions: "How many different values does the type allow? Count an optional field as “there” or “not there”, and everything of type `string` or `User[]` as one value.",
      items: [
        { prompt: "", code: "{ isLoading: boolean; error?: string; data?: User[] }", answers: ["8"] },
        { prompt: "", code: '{ status: "loading" }\n| { status: "failed"; error: string }\n| { status: "done"; data: User[] }', answers: ["3"] },
        { prompt: "", code: '{ role: "guest" | "user" | "admin"; active: boolean }', answers: ["6"] },
        { prompt: "", code: "{ email?: string; phone?: string }", answers: ["4"] },
      ].map((x) => ({ ...x, prompt: "How many values?" })),
    },
    {
      kind: "match",
      instructions: "Choose the repair.",
      pairs: [
        { left: "`isDraft` and `isPublished` can both be true", right: "one field `status` with a list of values" },
        { left: "`lat` without `lng`", right: "one optional object that contains both" },
        { left: "`count` differs from the number of items", right: "don't store it, compute it" },
        { left: "a plain string is passed where a checked email is expected", right: "a type that only the parser can create" },
        { left: "two active subscriptions for one user in the database", right: "a unique index" },
      ],
    },
    {
      kind: "truth-table",
      instructions: "The rule of the database: `(status = 'shipped') = (shipped_at IS NOT NULL)`. With s: “is shipped” and d: “has a date”, when does it hold?",
      items: [{ columns: ["s -> d", "d -> s", "s <-> d"], why: "Two implications: a shipped order has a date, and a date belongs only to a shipped order." }],
    },
  ]),
  quiz("specifications-quiz", "Quiz: specifications", [
    ["A decision table has 4 yes/no conditions. How many rows before merging?", "8", "*16", "4", "24"],
    ["When may two rows be merged into one with a dash?", "When their results are the same", "*When only one condition differs ¦ When they differ in exactly one condition and have the same result", "When they are neighbours"],
    ["A row with 3 dashes covers how many combinations?", "3", "6", "*8"],
    ["What do you test at the border “18 and over”?", "18 only", "*17 and 18", "18 and 19", "0 and 100"],
    ["Which pair of requirements has a gap?", "“up to 10” and “11 or more”, for whole numbers", "*“less than 100 g” and “more than 100 g”", "“members” and “everybody who isn't a member”"],
    ["What does a transition *table* show that a diagram easily hides?", "The start state", "*Forgotten combinations ¦ The combinations of state and event nobody has thought about", "The number of states"],
    ["Which of these is best stored as data and not as a state?", "`paid`", "*retry count ¦ the number of retries so far", "`loading`", "`cancelled`"],
    ["`{ a: boolean; b: boolean; c: boolean }` describes a thing with 4 sensible situations. How many illegal ones does the type allow?", "0", "2", "*4", "8"],
    ["Why does “parse, don't validate” help?", "It's faster", "*The type proves the check ¦ The result's type proves that the check was done", "It accepts more inputs"],
    ["Why can't a regular expression check that brackets are balanced to any depth?", "Regular expressions are too slow", "*It has only finitely many states ¦ It has finitely many states, and the depth is unlimited", "Brackets are special characters"],
  ]),
]);
