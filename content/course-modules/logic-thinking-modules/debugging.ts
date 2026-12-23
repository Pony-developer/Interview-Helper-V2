import { js, lecture, module_, practice, quiz } from "./shared";

export const debugging = module_("debugging-as-science", "Debugging as science", [
  lecture("hypotheses", "Hypotheses that can fail"),
  practice("hidden-rules-practice", "Practice: discover the hidden rule", [
    {
      kind: "probe",
      instructions: "Test examples, then choose the rule. You need some answers “no” before your choice counts.",
      items: [
        { prompt: "Three numbers. 2, 4, 6 fits the rule.", vars: ["a", "b", "c"], range: [-50, 100], rule: "a < b && b < c", first: [2, 4, 6], options: ["Three even numbers", "Each number is 2 more than the one before", "The numbers increase", "The third is the sum of the first two"], answer: 2, minNo: 2, why: "1, 2, 3 refutes “even”, and 1, 5, 100 refutes the rest. Tests such as 8, 10, 12 teach you nothing: every idea predicts “yes”." },
        { prompt: "Two numbers. 3 and 5 fit.", vars: ["x", "y"], range: [-50, 100], rule: "(x + y) % 2 == 0", first: [3, 5], options: ["Both are odd", "y is x + 2", "x is smaller than y", "Their sum is even"], answer: 3, minNo: 2 },
        { prompt: "One number. 12 fits.", vars: ["n"], range: [-50, 100], rule: "n % 3 == 0", first: [12], options: ["Divisible by 12", "Even", "Divisible by 3", "Divisible by 4", "Greater than 10"], answer: 2, minNo: 2 },
        { prompt: "Two numbers. 2 and 3 fit.", vars: ["a", "b"], range: [-50, 100], rule: "a * b > 0", first: [2, 3], options: ["Both are positive", "a is smaller than b", "Their product is positive", "Their sum is positive"], answer: 2, minNo: 2, why: "Two negative numbers fit as well: did you test them?" },
      ],
    },
  ]),
  lecture("bisection", "Bisection and isolation"),
  practice("bisect-practice", "Practice: find the first bad one", [
    {
      kind: "bisect",
      instructions: "Everything before the border is good, everything from it on is bad. Find the first bad one with the given number of tests.",
      items: [
        { prompt: "16 steps of a data pipeline. After which step is the data wrong for the first time? The last one is wrong.", total: 16, budget: 4, unit: "step", good: "data right", bad: "data wrong" },
        { prompt: "100 commits since the last good release.", total: 100, budget: 7, unit: "commit", good: "tests pass", bad: "tests fail" },
      ],
    },
    {
      kind: "answer",
      instructions: "How much work is it?",
      items: [
        { prompt: "How many tests are enough for 1,000 commits?", answers: ["10"], why: "2¹⁰ = 1024." },
        { prompt: "Each test takes 6 minutes. How many minutes do you save compared with testing 1,000 commits one after another in the worst case (999 tests)?", range: [5930, 5940], unit: "minutes", why: "(999 − 10) · 6 = 5,934." },
        { prompt: "A bug shows up in half of all runs. After how many runs without it is the chance of having missed it below 1%?", answers: ["7"], why: "(1/2)⁷ ≈ 0.8%." },
      ],
    },
    {
      kind: "choice",
      instructions: "When does bisection work?",
      items: [
        { prompt: "What do you check before anything else?", options: ["That the middle commit compiles", "That the good end is really good and the bad end really bad, with the same test", "That the list has a power of two of elements"], answer: 1 },
        { prompt: "The test fails only in one run out of five. You run it once per commit. What can happen?", options: ["Nothing, it only takes longer", "A bad commit passes as good, and the search ends in the wrong half", "A good commit counts as bad"], answer: 1 },
        { prompt: "It works on your machine but not on the server. What is the best approach?", options: ["Swap the differences one by one or half at a time until the behaviour flips", "Reinstall the server", "Read all the code again"], answer: 0 },
      ],
    },
  ]),
  lecture("causation", "Correlation and causation"),
  lecture("root-causes", "Root causes and real fixes"),
  practice("debugging-practice", "Practice: judge the evidence", [
    {
      kind: "table",
      instructions: "The page is slow. Three hypotheses. What does each predict?",
      columns: ["Hypothesis", "slow with an empty database?", "slow in a private window without extensions?"],
      rows: [
        ["a slow query over many rows", "{{yes/*no}}", "{{*yes/no}}"],
        ["huge images on the page", "{{*yes/no}}", "{{*yes/no}}"],
        ["a browser extension", "{{*yes/no}}", "{{yes/*no}}"],
      ],
      why: "Each combination of answers leaves exactly one hypothesis: two well-chosen tests are enough.",
    },
    {
      kind: "match",
      instructions: "Two things go together. Which explanation is it?",
      pairs: [
        { left: "Users who opened the tutorial stay longer. Keen users do both.", right: "a common cause" },
        { left: "Slow answers make people reload, which increases the load.", right: "the effect works back on the cause" },
        { left: "The survey among current users shows that everybody is satisfied.", right: "selection: some are missing from the data" },
        { left: "Of 1,000 pairs of metrics, 12 move together this week.", right: "chance" },
        { left: "With the new flag on, errors appear; off, they vanish; on again, they return.", right: "a cause, well supported" },
      ],
    },
    {
      kind: "order",
      instructions: "Put the work in order. One step doesn't belong.",
      items: [
        {
          prompt: "A customer reports: “Sometimes my changes are lost.”",
          lines: [
            "Note exactly what the customer did, expected and saw.",
            "Find a way to reproduce it.",
            "Write down three possible explanations.",
            "For each, note which observation would refute it.",
            "Run the test that separates the explanations best.",
            "Write a test that fails because of the bug.",
            "Repair the cause and see the test turn green.",
            "Look for the same mistake elsewhere.",
          ],
          extra: ["Change several suspicious places at once and wait for the next report."],
        },
      ],
    },
    {
      kind: "choice",
      instructions: "Judge.",
      items: [
        { prompt: "“If it's a race condition, a `sleep` changes the behaviour. The `sleep` changed the behaviour. So it's a race condition.”", options: ["Proved", "Supported, but not proved: other causes react to a delay too", "Refuted"], answer: 1 },
        { prompt: "Which hypothesis is the most useful?", options: ["“There's something wrong with the network.”", "“Requests over 1 MB are cut off by the proxy; smaller ones aren't affected.”", "“The system is overloaded or misconfigured.”"], answer: 1, why: "It forbids something: a request of 1.1 MB that goes through would refute it." },
        { prompt: "Configuration A has better results than B for small files and for large files, but worse in total. How is that possible?", options: ["It isn't", "A was given many more of the difficult large files", "The totals were added up wrongly"], answer: 1 },
        { prompt: "“The outage happened because Oleh typed the wrong command.” What is the best next question?", options: ["Why didn't Oleh pay attention?", "Why could one wrong command cause an outage, and why did nothing stop it?", "Who else has access?"], answer: 1 },
        { prompt: "After the repair, the error became rarer but didn't disappear. What is the likely explanation?", options: ["The repair needs time", "There are two causes, and you've removed one", "The measurement is wrong"], answer: 1 },
      ],
    },
  ]),
  js({
    slug: "bisect-by-program",
    title: "Practice: tools for the hunt",
    starter: `function firstBad(n, isBad) {
  return n;
}

function runsNeeded(p, risk) {
  return 1;
}

function minimise(list, fails) {
  return list;
}

let calls = 0;
const badFrom = (k) => (v) => (calls++, v >= k);
console.log(firstBad(1000, badFrom(777)), calls <= 10);
calls = 0;
console.log(firstBad(1000, badFrom(2)), firstBad(1000, badFrom(1000)), firstBad(2, badFrom(2)), calls <= 21);

console.log(runsNeeded(0.5, 0.01), runsNeeded(0.1, 0.01), runsNeeded(0.02, 0.05), runsNeeded(1, 0.01));

const needsBoth = (xs) => xs.includes(3) && xs.includes(7);
console.log(JSON.stringify(minimise([5, 3, 1, 7, 9, 2], needsBoth)));
console.log(JSON.stringify(minimise([3, 7, 3, 7], needsBoth)));
console.log(JSON.stringify(minimise([4, 8, 15, 16, 23, 42], (xs) => xs.reduce((s, x) => s + x, 0) > 50)));
`,
    solution: `function firstBad(n, isBad) {
  let good = 1, bad = n; // good is good, bad is bad
  while (bad - good > 1) {
    const mid = (good + bad) >> 1;
    if (isBad(mid)) bad = mid;
    else good = mid;
  }
  return bad;
}

function runsNeeded(p, risk) {
  let n = 0;
  for (let missed = 1; missed > risk; n++) missed *= 1 - p;
  return n;
}

function minimise(list, fails) {
  let rest = list;
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < rest.length; ) {
      const without = rest.toSpliced(i, 1);
      if (fails(without)) {
        rest = without;
        changed = true;
      } else i++;
    }
  }
  return rest;
}

let calls = 0;
const badFrom = (k) => (v) => (calls++, v >= k);
console.log(firstBad(1000, badFrom(777)), calls <= 10);
calls = 0;
console.log(firstBad(1000, badFrom(2)), firstBad(1000, badFrom(1000)), firstBad(2, badFrom(2)), calls <= 21);

console.log(runsNeeded(0.5, 0.01), runsNeeded(0.1, 0.01), runsNeeded(0.02, 0.05), runsNeeded(1, 0.01));

const needsBoth = (xs) => xs.includes(3) && xs.includes(7);
console.log(JSON.stringify(minimise([5, 3, 1, 7, 9, 2], needsBoth)));
console.log(JSON.stringify(minimise([3, 7, 3, 7], needsBoth)));
console.log(JSON.stringify(minimise([4, 8, 15, 16, 23, 42], (xs) => xs.reduce((s, x) => s + x, 0) > 50)));
`,
    expectedOutput: "777 true\n2 1000 2 true\n7 44 149 1\n[3,7]\n[3,7]\n[23,42]\n",
  }),
  quiz("debugging-quiz", "Quiz: debugging as science", [
    ["Which of these is an observation?", "The cache returns old data.", "*The page still showed the old name. ¦ After saving, the page still showed the old name.", "The server is overloaded.", "Somebody forgot to clear the cache."],
    ["Your hypothesis predicts P, and P is observed. What follows?", "The hypothesis is proved", "*The hypothesis is supported ¦ The hypothesis is supported but not proved", "Nothing at all"],
    ["Your hypothesis predicts P, and P isn't observed. What follows?", "*It or an assumption is false ¦ The hypothesis, or one of the assumptions behind the test, is false", "The hypothesis needs more time", "P was measured wrongly"],
    ["All of your hypotheses predict the same result of a test. What is the test worth?", "*Nothing: it can't separate them", "A lot: it confirms all of them", "It depends on the result"],
    ["You have 500 commits and one border between good and bad. How many tests are enough?", "50", "22", "*9", "250"],
    ["Which condition makes `git bisect` unreliable?", "A long history", "*A flaky test ¦ A test that sometimes misses the bug", "Many authors"],
    ["Returning aeroplanes had few hits in the engines. Which conclusion did Wald draw?", "Engines are rarely hit", "*Protect the engines ¦ Aeroplanes hit in the engine didn't return, so protect the engines", "Protect the places with the most holes"],
    ["What shows a cause most convincingly?", "A strong correlation over a year", "*Switching it on and off ¦ The effect appears and disappears when you switch the suspected cause on and off", "An expert's opinion"],
    ["After an extremely bad week, a new rule is introduced, and the next week is better. What should you consider?", "The rule works", "*It would have improved anyway ¦ An extreme week is usually followed by a more ordinary one anyway", "The rule should be made stricter"],
    ["When is a bug really fixed? Choose all that belong.", "*A test that failed before the change now passes", "*The explanation covers all observations", "Nobody has complained for two days", "The code looks cleaner"],
  ]),
]);
