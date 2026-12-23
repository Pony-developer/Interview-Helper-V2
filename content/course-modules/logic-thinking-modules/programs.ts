import { js, lecture, module_, practice, quiz } from "./shared";

const YN = "{{*yes/no}}";
const NY = "{{yes/*no}}";

export const programs = module_("reasoning-about-programs", "Reasoning about programs", [
  lecture("tracing-code", "Tracing: be the machine"),
  practice("trace-practice", "Practice: trace tables", [
    {
      kind: "table",
      instructions: "What are the values after each line?",
      code: "let a = 5, b = 3;\na = a + b;\nb = a - b;\na = a - b;",
      columns: ["after line", "a", "b"],
      rows: [
        ["1", "5", "3"],
        ["2", "[[8]]", "[[3]]"],
        ["3", "[[8]]", "[[5]]"],
        ["4", "[[3]]", "[[5]]"],
      ],
      why: "The values are exchanged without a third variable. (Clever; a destructuring swap is better.)",
    },
    {
      kind: "table",
      instructions: "Trace the loop. Write the values at the end of each round.",
      code: 'let n = 13, s = "";\nwhile (n > 0) {\n  s = (n % 2) + s;\n  n = Math.floor(n / 2);\n}',
      columns: ["round", "s", "n"],
      rows: [
        ["1", "[[1]]", "[[6]]"],
        ["2", "[[01]]", "[[3]]"],
        ["3", "[[101]]", "[[1]]"],
        ["4", "[[1101]]", "[[0]]"],
      ],
      why: "It writes n in binary.",
    },
    {
      kind: "table",
      instructions: "The code looks for the two largest values. Which branch is taken, and what is stored?",
      code: "let best = -1, second = -1;\nfor (const x of [4, 9, 6, 9]) {\n  if (x > best) { second = best; best = x; }   // A\n  else if (x > second) second = x;            // B\n}",
      columns: ["x", "branch", "best", "second"],
      rows: [
        ["4", "{{*A/B/none}}", "[[4]]", "[[-1]]"],
        ["9", "{{*A/B/none}}", "[[9]]", "[[4]]"],
        ["6", "{{A/*B/none}}", "[[9]]", "[[6]]"],
        ["9", "{{A/*B/none}}", "[[9]]", "[[9]]"],
      ],
      why: "If “second largest” means a different value (6), the last row shows a bug.",
    },
    {
      kind: "answer",
      instructions: "How many?",
      items: [
        { prompt: "How many rounds?", code: "for (let i = 3; i <= 17; i++) { … }", answers: ["15"], why: "17 − 3 + 1." },
        { prompt: "How many rounds?", code: "for (let i = 0; i < 20; i += 3) { … }", answers: ["7"], why: "0, 3, 6, 9, 12, 15, 18." },
        { prompt: "How many rounds for `n = 100`?", code: "while (n > 1) n = Math.floor(n / 2);", answers: ["6"], why: "50, 25, 12, 6, 3, 1." },
        { prompt: "A road 100 m long has a lamp every 20 m, with one at both ends. How many lamps?", answers: ["6"] },
        { prompt: "What does it print?", code: "const grid = Array(3).fill([]);\ngrid[0].push(1);\ngrid[1].push(2);\nconsole.log(grid[2].length);", answers: ["2"], why: "Three names for one array." },
      ],
    },
  ]),
  lecture("contracts", "Preconditions and postconditions"),
  practice("contracts-practice", "Practice: contracts", [
    {
      kind: "sort",
      instructions: "The function already has callers. Which changes are safe for all of them?",
      groups: [
        { id: "safe", label: "Safe" },
        { id: "breaks", label: "Can break callers" },
      ],
      items: [
        { text: "It now accepts unsorted lists as well.", group: "safe", why: "It demands less." },
        { text: "It now throws if the list is empty.", group: "breaks", why: "It demands more." },
        { text: "It returned some matching user; now it returns the newest one.", group: "safe", why: "It promises more." },
        { text: "It may now return `null` when nothing is found; it used to return an empty list.", group: "breaks" },
        { text: "A required parameter became optional.", group: "safe" },
        { text: "It now sorts the list it was given, in place.", group: "breaks", why: "It used to leave the argument unchanged, and callers rely on that, written down or not." },
      ],
    },
    {
      kind: "choice",
      instructions: "The stupidest function test: which specifications are satisfied by a useless function?",
      items: [
        { prompt: "“`sort(a)` returns a list in ascending order.” Which functions satisfy it literally?", options: ["`() => []`", "`(a) => a`", "`(a) => a.map(() => 0)`", "`(a) => [...a].reverse()`"], answer: [0, 2] },
        { prompt: "Which postcondition for `dedupe(a)` is complete?", options: ["The result has no duplicates.", "Each element of the result is in a, and there are no duplicates.", "The result has no duplicates and contains exactly the values that occur in a."], answer: 2, why: "`() => []` satisfies the first two." },
        { prompt: "`binarySearch` was called with an unsorted list and returned −1 although the value was there. Whose bug is it?", options: ["The function's", "The caller's", "Nobody's"], answer: 1 },
      ],
    },
    {
      kind: "formula",
      instructions: "Work backwards: what must hold **before** the code, so that the goal holds after it? Write the simplest condition.",
      items: [
        { prompt: "`x = y + 3;` Goal: `x > 10`.", names: { y: { range: [-5, 25] } }, answer: "y > 7", max: 0 },
        { prompt: "`i = i + 1;` Goal: `i < n`. (n is at most 12.)", names: { i: { range: [-2, 14] }, n: { range: [0, 12] } }, answer: "i + 1 < n", max: 0 },
        { prompt: "`if (x < 0) x = -x;` Goal: `x > 5`.", names: { x: { range: [-20, 20] } }, answer: "x < -5 || x > 5", max: 1, why: "Each branch gives its own part." },
        { prompt: "`x = 2 * x; x = x - 4;` Goal: `x >= 0`.", names: { x: { range: [-10, 10] } }, answer: "x >= 2", max: 0 },
      ],
    },
  ]),
  lecture("loop-invariants", "Loop invariants"),
  lecture("termination", "Termination"),
  practice("invariants-practice", "Practice: what stays true", [
    {
      kind: "table",
      instructions: "Which of the statements are true **every time** the condition `i < a.length` is checked, for any non-empty list of numbers?",
      code: "let m = a[0], i = 1;\nwhile (i < a.length) {\n  if (a[i] > m) m = a[i];\n  i++;\n}",
      columns: ["statement", "invariant?", "useful for proving that m is the maximum?"],
      rows: [
        ["m is the largest of a[0..i)", YN, YN],
        ["i ≥ 1", YN, NY],
        ["m is the largest element of a", NY, NY],
        ["m ≥ a[i]", NY, NY],
      ],
      why: "The third is true only at the end. The first is strong enough to give it and weak enough to hold from the start.",
    },
    {
      kind: "order",
      instructions: "Build the binary search from its invariant: everything before `lo` is `< x`, everything from `hi` on is `>= x`. Two lines don't belong.",
      items: [
        {
          code: true,
          lines: ["let lo = 0, hi = a.length;", "while (lo < hi) {", "  const mid = (lo + hi) >> 1;", "  if (a[mid] < x) lo = mid + 1;", "  else hi = mid;", "}", "return lo;"],
          extra: ["  if (a[mid] < x) lo = mid;", "  else hi = mid - 1;"],
          why: "`lo = mid` can loop for ever, and `hi = mid - 1` may throw away the answer.",
        },
      ],
    },
    {
      kind: "assign",
      instructions: "A loop with `lo = mid` got stuck. Find a state in which a round changes nothing.",
      items: [
        {
          prompt: "`mid` is the middle of `lo` and `hi`, rounded down.",
          vars: { lo: { domain: [0, 9] }, hi: { domain: [0, 9] }, mid: { domain: [0, 9] } },
          rules: [
            { text: "The loop isn't finished: lo < hi.", f: "lo < hi" },
            { text: "mid = ⌊(lo + hi) / 2⌋", f: "2 * mid <= lo + hi && lo + hi < 2 * mid + 2" },
            { text: "The assignment `lo = mid` changes nothing.", f: "mid == lo" },
          ],
          live: true,
          why: "It happens whenever hi = lo + 1. Rounding up cures it.",
        },
      ],
    },
    {
      kind: "choice",
      instructions: "Find the variant: a whole number with a floor that falls in every round.",
      items: [
        { prompt: "a and b are positive integers.", code: "while (a !== b) {\n  if (a > b) a = a - b;\n  else b = b - a;\n}", options: ["a", "a − b", "a + b", "There's none: it may not stop"], answer: 2 },
        { prompt: "Does this loop always stop?", code: "for (let x = 0; x !== 1; x += 0.1) steps++;", options: ["Yes, after 10 rounds", "Yes, after 11 rounds", "No"], answer: 2, why: "x never equals 1 exactly." },
        { prompt: "A graph search puts each neighbour into the queue without marking visited nodes. When does it run for ever?", options: ["When the graph is large", "When a cycle can be reached", "When the graph has several parts"], answer: 1 },
      ],
    },
    {
      kind: "answer",
      instructions: "Puzzles with an invariant. What doesn't change, or changes in a regular way?",
      items: [
        { prompt: "On the board are the numbers 1, 2, …, 10. A move erases two numbers a, b and writes a + b − 1. Which number is left at the end?", answers: ["46"], why: "The sum starts at 55 and falls by 1 in each of the 9 moves. The order doesn't matter." },
        { prompt: "10 coins show heads. A move turns over any two coins. Can you reach exactly one tail? (yes or no)", answers: ["no"], why: "The number of tails stays even." },
        { prompt: "A bar of chocolate has 4 × 6 pieces. You break one piece of it along a line at a time. How many breaks until all 24 are separate?", answers: ["23"], why: "Each break increases the number of parts by one." },
      ],
    },
  ]),
  js({
    slug: "binary-search-invariant",
    title: "Practice: binary search from its invariant",
    starter: `// The smallest i in 0…n-1 with test(i), or n. test is false up to some point and true from there on.
function firstTrue(n, test) {
  return n;
}

function lowerBound(a, x) {
  return -1;
}

function upperBound(a, x) {
  return -1;
}

function count(a, x) {
  return 0;
}

const a = [1, 3, 3, 3, 7, 9];
console.log(lowerBound(a, 3), lowerBound(a, 0), lowerBound(a, 4), lowerBound(a, 10));
console.log(upperBound(a, 3), upperBound(a, 0), upperBound(a, 9));
console.log(count(a, 3), count(a, 7), count(a, 5), count([], 1));
console.log(firstTrue(100, (i) => i * i >= 2000), firstTrue(10, () => false), firstTrue(10, () => true));
let calls = 0;
console.log(firstTrue(1_000_000, (i) => (calls++, i >= 123_456)), calls <= 21);
`,
    solution: `function firstTrue(n, test) {
  let lo = 0, hi = n; // before lo: false, from hi on: true
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (test(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const lowerBound = (a, x) => firstTrue(a.length, (i) => a[i] >= x);
const upperBound = (a, x) => firstTrue(a.length, (i) => a[i] > x);
const count = (a, x) => upperBound(a, x) - lowerBound(a, x);

const a = [1, 3, 3, 3, 7, 9];
console.log(lowerBound(a, 3), lowerBound(a, 0), lowerBound(a, 4), lowerBound(a, 10));
console.log(upperBound(a, 3), upperBound(a, 0), upperBound(a, 9));
console.log(count(a, 3), count(a, 7), count(a, 5), count([], 1));
console.log(firstTrue(100, (i) => i * i >= 2000), firstTrue(10, () => false), firstTrue(10, () => true));
let calls = 0;
console.log(firstTrue(1_000_000, (i) => (calls++, i >= 123_456)), calls <= 21);
`,
    expectedOutput: "1 0 4 6\n4 0 6\n3 1 0 0\n45 10 0\n123456 true\n",
  }),
  quiz("programs-quiz", "Quiz: reasoning about programs", [
    ["How many numbers are there from 7 to 25, both included?", "18", "*19", "17", "20"],
    ["A caller breaks the precondition. What has the function promised?", "To throw an exception", "To return `null`", "*Nothing"],
    ["An override in a subclass is a safe replacement if it…", "demands more and promises less", "*demands no more and promises no less", "demands exactly the same and returns the same type"],
    ["Goal after `x = x - 2;`: `x >= 5`. What must hold before it?", "x ≥ 3", "x ≥ 5", "*x ≥ 7"],
    ["When must a loop invariant hold?", "At each line of the body", "*At each condition check ¦ Each time the loop condition is checked", "Only after the loop"],
    ["Which statement is the best invariant for a loop that adds up a list?", "`sum` is the sum of the whole list", "*`sum` is the sum of the first `i` elements", "`i` is not negative"],
    ["An invariant and the end condition together should give…", "the running time", "*the postcondition", "the precondition"],
    ["How do you show that a loop stops?", "By running it on large inputs", "*By naming a shrinking number ¦ By naming a whole number with a lower limit that falls in every round", "By finding an invariant"],
    ["What does the halting problem say?", "*No program can decide for all programs and inputs whether they stop", "It's impossible to prove that a given loop stops", "Every sufficiently long program contains an infinite loop"],
    ["`const rows = Array(5).fill([]);` What happens after `rows[0].push(1)`?", "Only the first row contains 1", "*All five rows contain 1", "An error is thrown"],
  ]),
]);
