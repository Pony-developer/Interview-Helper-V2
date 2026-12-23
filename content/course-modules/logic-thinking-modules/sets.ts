import { js, lecture, module_, practice, quiz } from "./shared";

export const sets = module_("sets-relations-functions", "Sets, relations and functions", [
  lecture("sets", "Sets"),
  practice("venn-practice", "Practice: Venn diagrams", [
    {
      kind: "venn",
      instructions: "Shade the set.",
      items: [
        { prompt: "Users who are subscribed but haven't opened the letter", sets: ["Subscribed", "Opened"], expr: "Subscribed && !Opened" },
        { prompt: "Rows that a full outer join of A and B returns", sets: ["A", "B"], expr: "A || B" },
        { prompt: "Users with exactly one of the two features", sets: ["Search", "Export"], expr: "Search ^ Export" },
        { prompt: "Active users who are admins or testers", sets: ["Active", "Admin", "Tester"], expr: "Active && (Admin || Tester)" },
        { prompt: "Users in at least two of the three groups", sets: ["A", "B", "C"], expr: "(A && B) || (A && C) || (B && C)" },
        { prompt: "Everything that breaks the rule “every admin is active”", sets: ["Admin", "Active"], expr: "Admin && !Active", why: "A rule A ⊆ B is broken exactly by the elements of A \\ B." },
      ],
    },
    {
      kind: "answer",
      instructions: "Count.",
      items: [
        { prompt: "Of 40 developers, 25 know Go, 18 know Rust and 8 know both. How many know at least one of the two?", answers: ["35"], why: "25 + 18 − 8." },
        { prompt: "How many of them know neither?", answers: ["5"] },
        { prompt: "Of 100 requests, 30 were slow and 20 failed. What is the smallest possible number of requests with a problem?", answers: ["30"], why: "If all the failed ones were slow too." },
        { prompt: "How many subsets does a set of 6 permissions have?", answers: ["64"] },
        { prompt: "4 browsers, 3 operating systems, 5 languages. How many combinations are there to test?", answers: ["60"] },
      ],
    },
  ]),
  lecture("relations", "Relations, orders and dependencies"),
  practice("relations-practice", "Practice: properties of relations", [
    {
      kind: "table",
      instructions: "Which properties does each relation have?",
      columns: ["Relation", "reflexive", "symmetric", "transitive"],
      rows: [
        ["x ≤ y on numbers", "{{*yes/no}}", "{{yes/*no}}", "{{*yes/no}}"],
        ["x < y on numbers", "{{yes/*no}}", "{{yes/*no}}", "{{*yes/no}}"],
        ["x follows y on a social network", "{{yes/*no}}", "{{yes/*no}}", "{{yes/*no}}"],
        ["x and y have the same length (strings)", "{{*yes/no}}", "{{*yes/no}}", "{{*yes/no}}"],
        ["x and y differ by at most 1 (integers)", "{{*yes/no}}", "{{*yes/no}}", "{{yes/*no}}"],
      ],
      why: "Only “the same length” is an equivalence relation, so only it gives clean groups.",
    },
    {
      kind: "world",
      instructions: "Build a relation with the required properties.",
      items: [
        {
          prompt: "Symmetric, but not transitive.",
          objects: ["a", "b", "c"],
          rels: { knows: "knows" },
          statements: [
            { f: "all x: all y: knows(x, y) -> knows(y, x)", text: "Symmetric.", want: true },
            { f: "all x: all y: all z: knows(x, y) && knows(y, z) -> knows(x, z)", text: "Transitive.", want: false },
          ],
          live: true,
          solution: { knows: ["a>b", "b>a", "b>c", "c>b"] },
          why: "Even a and b alone are enough: a knows b, b knows a, but a doesn't know a.",
        },
        {
          prompt: "Tasks that block each other in a cycle: nobody can start first, although nothing blocks itself.",
          objects: ["build", "test", "ship"],
          rels: { blocks: "blocks" },
          statements: [
            { f: "all x: some y: blocks(y, x)", text: "Everything is blocked by something.", want: true },
            { f: "some x: blocks(x, x)", text: "Something blocks itself.", want: false },
            { f: "some x: some y: blocks(x, y) && blocks(y, x)", text: "Two tasks block each other.", want: false },
          ],
          live: true,
          solution: { blocks: ["build>test", "test>ship", "ship>build"] },
        },
      ],
    },
    {
      kind: "order",
      instructions: "Find an order in which the packages can be installed: every package after the ones it needs. Several orders are right.",
      items: [
        {
          prompt: "`app` needs `ui` and `api`. `ui` needs `icons`. `api` needs `http`. `icons` and `http` need nothing.",
          lines: ["icons", "http", "ui", "api", "app"],
          before: [[1, 3], [2, 4], [3, 5], [4, 5]],
          code: true,
        },
      ],
    },
  ]),
  js({
    slug: "sync-plan",
    title: "Practice: a synchronisation plan",
    starter: `function plan(current, desired) {
  return { create: [], update: [], remove: [] };
}

function affected(changed, dependsOn) {
  return [];
}

const current = [{ id: "a", value: 1 }, { id: "b", value: 2 }, { id: "c", value: 3 }];
const desired = [{ id: "d", value: 9 }, { id: "c", value: 3 }, { id: "b", value: 5 }];
console.log(JSON.stringify(plan(current, desired)));
console.log(JSON.stringify(plan(current, current)));
console.log(JSON.stringify(plan([], desired)));

const deps = { app: ["ui", "api"], ui: ["icons"], api: ["http"], tests: ["app"], icons: [], http: ["log"], log: ["http"] };
console.log(affected("icons", deps).join(" "));
console.log(affected("http", deps).join(" "));
console.log(affected("tests", deps).length);
`,
    solution: `function plan(current, desired) {
  const now = new Map(current.map((x) => [x.id, x.value]));
  const then = new Map(desired.map((x) => [x.id, x.value]));
  return {
    create: [...then.keys()].filter((id) => !now.has(id)).sort(),
    update: [...then.keys()].filter((id) => now.has(id) && now.get(id) !== then.get(id)).sort(),
    remove: [...now.keys()].filter((id) => !then.has(id)).sort(),
  };
}

function affected(changed, dependsOn) {
  const seen = new Set();
  const stack = [changed];
  while (stack.length) {
    const target = stack.pop();
    for (const [module, uses] of Object.entries(dependsOn)) {
      if (uses.includes(target) && !seen.has(module)) {
        seen.add(module);
        stack.push(module);
      }
    }
  }
  seen.delete(changed);
  return [...seen].sort();
}

const current = [{ id: "a", value: 1 }, { id: "b", value: 2 }, { id: "c", value: 3 }];
const desired = [{ id: "d", value: 9 }, { id: "c", value: 3 }, { id: "b", value: 5 }];
console.log(JSON.stringify(plan(current, desired)));
console.log(JSON.stringify(plan(current, current)));
console.log(JSON.stringify(plan([], desired)));

const deps = { app: ["ui", "api"], ui: ["icons"], api: ["http"], tests: ["app"], icons: [], http: ["log"], log: ["http"] };
console.log(affected("icons", deps).join(" "));
console.log(affected("http", deps).join(" "));
console.log(affected("tests", deps).length);
`,
    expectedOutput: "{\"create\":[\"d\"],\"update\":[\"b\"],\"remove\":[\"a\"]}\n{\"create\":[],\"update\":[],\"remove\":[]}\n{\"create\":[\"b\",\"c\",\"d\"],\"update\":[],\"remove\":[]}\napp tests ui\napi app log tests\n0\n",
  }),
  lecture("functions-and-pigeonhole", "Functions and the pigeonhole principle"),
  practice("pigeonhole-practice", "Practice: functions and pigeons", [
    {
      kind: "sort",
      instructions: "Can the original always be restored from the result?",
      groups: [
        { id: "inj", label: "Injective: yes" },
        { id: "not", label: "Not injective: no" },
      ],
      items: [
        { text: "n → 2n (integers)", group: "inj" },
        { text: "s → s.toLowerCase()", group: "not" },
        { text: "n → n² (integers)", group: "not", why: "3 and −3 meet." },
        { text: "a file → its ZIP archive", group: "inj" },
        { text: "a password → its 256-bit hash", group: "not", why: "There are more possible passwords than hashes." },
        { text: "a list → the sorted list", group: "not" },
        { text: "a list → the reversed list", group: "inj", why: "Reverse it again." },
      ],
    },
    {
      kind: "answer",
      instructions: "Pigeons and holes.",
      items: [
        { prompt: "A drawer holds 10 black and 10 white socks. How many must you take in the dark to be sure of a pair of the same colour?", answers: ["3"] },
        { prompt: "…and to be sure of a **black** pair?", answers: ["12"], why: "In the worst case you first take all 10 white ones." },
        { prompt: "A cluster runs 25 jobs on 8 machines. What number of jobs does the busiest machine have at least?", answers: ["4"], why: "⌈25 / 8⌉ = 4." },
        { prompt: "How many people guarantee that two of them were born in the same month?", answers: ["13"] },
        { prompt: "100 players in a knockout tournament. How many matches until there's a winner?", answers: ["99"], why: "Every match eliminates exactly one player." },
        { prompt: "Among how many integers must there be two whose difference is divisible by 7?", answers: ["8"], why: "There are 7 remainders." },
      ],
    },
    {
      kind: "choice",
      instructions: "Which constraint states the property?",
      items: [
        { prompt: "“Different users have different emails” (the function user → email is injective).", options: ["`NOT NULL`", "a unique index", "a foreign key", "`CHECK`"], answer: 1 },
        { prompt: "“Every user has an email” (the function is total).", options: ["`NOT NULL`", "a unique index", "a foreign key", "an index"], answer: 0 },
        { prompt: "A start-up promises a lossless algorithm that makes **every** file at least 1% smaller. What do you say?", options: ["Test it on many files", "Impossible: there are more files than shorter files", "Possible only for text", "Possible with enough memory"], answer: 1 },
      ],
    },
  ]),
  quiz("sets-quiz", "Quiz: sets, relations and functions", [
    ["Which operation gives the elements to delete when a list `old` is synchronised with `new`?", "*old \\ new", "new \\ old", "old ∩ new", "old ∪ new"],
    ["A has 12 elements, B has 9, A ∩ B has 4. How many has A ∪ B?", "21", "*17", "25", "13"],
    ["Is the empty set a subset of {1, 2}?", "*Yes, because it contains no element that isn't in {1, 2}", "No, because it has no elements in common with {1, 2}", "Only if we define it so"],
    ["Which relation can safely be used for grouping?", "“the names differ by at most one letter”", "*“the emails are equal after lower-casing”", "“x is older than y”", "“the points are closer than 1 km”"],
    ["“x depends on y” contains the cycle a → b → c → a. What can't you do?", "Compute what depends on a", "*Order the tasks by need ¦ Put the tasks in an order in which each comes after what it needs", "Draw the graph"],
    ["Is “follows” on a social network symmetric?", "Yes", "*No ¦ No: Ann may follow Bob without being followed back", "Only for public accounts"],
    ["When can a function be undone?", "When it's pure", "*When no two inputs share an output ¦ When different inputs always give different outputs", "When it's defined for every input"],
    ["Why can't a 64-bit hash of arbitrary files be free of collisions?", "Hash functions contain bugs", "*There are more files than 64-bit values", "Two files may have the same name"],
    ["What do `NOT NULL` + `UNIQUE` on `users.email` say about the function user → email?", "*It's total and injective", "It's total and surjective", "It's bijective"],
    ["A group of 50 people. What is guaranteed?", "Two share a birthday", "*At least five were born in the same month", "Someone was born in each month"],
  ]),
]);
