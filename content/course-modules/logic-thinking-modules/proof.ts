import { js, lecture, module_, practice, quiz } from "./shared";

const STRESS_TAIL = `// Slow, but obviously right: the largest sum of a non-empty run of neighbours
function slowMax(a) {
  let best = -Infinity;
  for (let i = 0; i < a.length; i++)
    for (let j = i; j < a.length; j++) best = Math.max(best, a.slice(i, j + 1).reduce((s, x) => s + x, 0));
  return best;
}

function cleverA(a) {
  let best = 0, current = 0;
  for (const x of a) {
    current = Math.max(0, current + x);
    best = Math.max(best, current);
  }
  return best;
}

function cleverB(a) {
  let best = a[0], current = a[0];
  for (let i = 1; i < a.length - 1; i++) {
    current = Math.max(a[i], current + a[i]);
    best = Math.max(best, current);
  }
  return best;
}

function cleverC(a) {
  let best = a[0], current = a[0];
  for (let i = 1; i < a.length; i++) {
    current = Math.max(a[i], current + a[i]);
    best = Math.max(best, current);
  }
  return best;
}

console.log(JSON.stringify(lists([0, 1], 2)));
console.log(lists([1, 2, 3], 4).length);
const inputs = lists([-1, 2, 0], 5).filter((a) => a.length > 0);
console.log(JSON.stringify(attack(cleverA, slowMax, inputs)));
console.log(JSON.stringify(attack(cleverB, slowMax, inputs)));
console.log(JSON.stringify(attack(cleverC, slowMax, inputs)));
`;

export const proofAndInduction = module_("proof-and-induction", "Mathematical proof and induction", [
  lecture("proof-techniques", "Proof techniques"),
  practice("proof-order-practice", "Practice: rebuild the proof", [
    {
      kind: "order",
      instructions: "Put the lines in order. Some don't belong.",
      items: [
        {
          prompt: "The sum of two odd numbers is even.",
          lines: ["Let a and b be arbitrary odd numbers.", "Then a = 2m + 1 and b = 2n + 1 for some integers m and n.", "So a + b = 2m + 2n + 2 = 2(m + n + 1).", "This is twice an integer, so a + b is even."],
          extra: ["Then a = 2m + 1 and b = 2m + 1 for some integer m.", "For example, 3 + 5 = 8."],
          why: "With the same m for both, you would prove it only for equal numbers.",
        },
        {
          prompt: "There's no largest prime.",
          lines: ["Suppose there is a largest prime, so that p₁, …, pₙ are all the primes.", "Let N = p₁ · p₂ · … · pₙ + 1.", "Dividing N by any pᵢ leaves remainder 1.", "But N > 1 has a prime divisor, which can't be any of the pᵢ.", "That contradicts the assumption that the list contains all primes."],
          extra: ["So N is a prime number."],
          why: "N needn't be prime: 2 · 3 · 5 · 7 · 11 · 13 + 1 = 30031 = 59 · 509. The proof only needs a prime divisor outside the list.",
        },
      ],
    },
    {
      kind: "match",
      instructions: "Which technique would you try first?",
      pairs: [
        { left: "If n³ is odd, then n is odd.", right: "contraposition" },
        { left: "√2 isn't a fraction.", right: "contradiction" },
        { left: "n² has remainder 0 or 1 on division by 4.", right: "cases: n even, n odd" },
        { left: "Some sorting algorithm needs only O(1) extra memory.", right: "show one" },
        { left: "For every n ≥ 1, 1 + 3 + 5 + … + (2n − 1) = n².", right: "induction" },
        { left: "Every odd number greater than 1 is prime. (You doubt it.)", right: "a counterexample" },
      ],
    },
    {
      kind: "choice",
      instructions: "What's wrong with the proof?",
      items: [
        { prompt: "“n² + n + 41 is prime for every n: we checked n = 0, 1, 2, …, 39.”", options: ["Nothing", "Examples don't prove a statement about every n", "The formula was calculated wrongly"], answer: 1 },
        { prompt: "“Every integer is either positive or negative. In both cases x² > 0. So x² > 0 for every integer.”", options: ["Squares can be negative", "The cases don't cover everything", "The conclusion follows, but isn't interesting"], answer: 1, why: "Zero is missing." },
        { prompt: "“The cache is never stale. Suppose it were: then users would see old data. They don't, because the cache is never stale.”", options: ["It's circular", "It's a correct proof by contradiction", "The cases aren't complete"], answer: 0 },
      ],
    },
  ]),
  lecture("induction", "Induction"),
  lecture("strong-induction", "Strong induction and recursive data"),
  practice("induction-practice", "Practice: induction", [
    {
      kind: "order",
      instructions: "Assemble the proof. One line doesn't belong.",
      items: [
        {
          prompt: "n < 2ⁿ for every n ≥ 0.",
          lines: ["Base case: for n = 0 we have 0 < 1 = 2⁰.", "Assume that n < 2ⁿ for some n ≥ 0.", "Then n + 1 < 2ⁿ + 1.", "Since 1 ≤ 2ⁿ, this is at most 2ⁿ + 2ⁿ = 2ⁿ⁺¹.", "So n + 1 < 2ⁿ⁺¹, and the claim holds for every n ≥ 0."],
          extra: ["Assume that n < 2ⁿ for every n ≥ 0."],
          why: "Assuming it for every n would be assuming what you want to prove.",
        },
      ],
    },
    {
      kind: "table",
      instructions: "Look at the small cases first. What's the sum of the first n odd numbers?",
      columns: ["n", "1 + 3 + … + (2n − 1)", "the number added to get the next sum"],
      rows: [
        ["1", "[[1]]", "[[3]]"],
        ["2", "[[4]]", "[[5]]"],
        ["3", "[[9]]", "[[7]]"],
        ["4", "[[16]]", "[[9]]"],
        ["n", "[[n^2|n²|n*n|n·n|n**2]]", "[[2n+1|2n + 1|2*n+1|2·n+1|2*n + 1]]"],
      ],
      why: "The step of the proof: n² + (2n + 1) = (n + 1)².",
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "“All horses have the same colour.” From which n to n + 1 does the step fail?", options: ["0 to 1", "1 to 2", "2 to 3", "It fails only for very large n"], answer: 1 },
        { prompt: "You prove that `mergeSort(a)` is right. What may you assume about the recursive calls?", options: ["Nothing", "That they are right for shorter lists", "That they are right for all lists, including `a`"], answer: 1 },
        { prompt: "`merge` is replaced by a function that may return its result unsorted when one list is empty. Which part of the proof of `mergeSort` breaks?", options: ["The base case", "The inductive step", "Termination"], answer: 1 },
        { prompt: "A recursive check `isBalanced(tree)` calls `height` at each node and is slow. What is the usual “stronger claim”?", options: ["Return both the height and whether the subtree is balanced", "Check only the root", "Sort the nodes first"], answer: 0, why: "A richer result gives the parent all it needs in one visit." },
      ],
    },
    {
      kind: "answer",
      instructions: "Use the formula: a binary tree of height h has at most 2ʰ − 1 nodes.",
      items: [
        { prompt: "How many nodes can a tree of height 5 have at most?", answers: ["31"] },
        { prompt: "What is the smallest possible height of a binary tree with 1000 nodes?", answers: ["10"], why: "2⁹ − 1 = 511 is too few, 2¹⁰ − 1 = 1023 is enough." },
      ],
    },
  ]),
  lecture("conjectures", "Guessing, attacking, repairing"),
  practice("conjectures-practice", "Practice: destroy the conjecture", [
    {
      kind: "assign",
      instructions: "Each claim is false. Find a counterexample.",
      items: [
        { prompt: "“x² > x for every integer x.”", vars: { x: { domain: [-20, 20] } }, rules: [{ text: "x² isn't greater than x.", f: "!(x * x > x)" }] },
        { prompt: "“If x · y is even, then x and y are both even.”", vars: { x: { domain: [1, 9] }, y: { domain: [1, 9] } }, rules: [{ text: "x · y is even.", f: "(x * y) % 2 == 0" }, { text: "x or y is odd.", f: "x % 2 == 1 || y % 2 == 1" }] },
        { prompt: "“A number divisible by 4 and by 6 is divisible by 24.”", vars: { n: { domain: [1, 200] } }, rules: [{ text: "n is divisible by 4 and by 6.", f: "n % 4 == 0 && n % 6 == 0" }, { text: "n isn't divisible by 24.", f: "n % 24 != 0" }], why: "It's divisible by their least common multiple, 12." },
        { prompt: "“Every fourth year is a leap year.” Find a year between 1890 and 2110.", vars: { year: { domain: [1890, 2110] } }, rules: [{ text: "The year is divisible by 4.", f: "year % 4 == 0" }, { text: "It isn't a leap year: divisible by 100, but not by 400.", f: "year % 100 == 0 && year % 400 != 0" }] },
        { prompt: "“n² − n + 11 is prime for every n ≥ 0.” Find n and a divisor d.", vars: { n: { domain: [0, 20] }, d: { domain: [2, 60] } }, rules: [{ text: "d divides n² − n + 11.", f: "(n * n - n + 11) % d == 0" }, { text: "d is smaller than n² − n + 11.", f: "d < n * n - n + 11" }], why: "It works for 0 … 10. For n = 11 all three terms contain 11." },
      ],
    },
    {
      kind: "choice",
      instructions: "You found that `median(list)` is wrong for the list `[]`. What is the best next step?",
      items: [{ prompt: "Choose.", options: ["Add `if (list.length === 0) return 0;` and move on", "Ask what the empty list has in common with other inputs, and test lists with 1 and 2 elements too", "Tell the users not to pass empty lists"], answer: 1, why: "A counterexample usually has a family." }],
    },
  ]),
  js({
    slug: "stress-test",
    title: "Practice: a stress test that finds the smallest counterexample",
    starter: `function lists(values, maxLength) {
  return [];
}

function attack(fast, slow, inputs) {
  return null;
}

${STRESS_TAIL}`,
    solution: `function lists(values, maxLength) {
  const all = [[]];
  let last = [[]];
  for (let n = 1; n <= maxLength; n++) {
    last = last.flatMap((list) => values.map((v) => [...list, v]));
    all.push(...last);
  }
  return all;
}

function attack(fast, slow, inputs) {
  return inputs.find((input) => fast(input) !== slow(input)) ?? null;
}

${STRESS_TAIL}`,
    expectedOutput: "[[],[0],[1],[0,0],[0,1],[1,0],[1,1]]\n121\n[-1]\n[-1,2]\nnull\n",
  }),
  quiz("proof-quiz", "Quiz: proof and induction", [
    ["You prove something “for every integer n” and begin with “let n = 2k”. What have you forgotten?", "*The odd numbers", "The base case", "The negative numbers", "Nothing"],
    ["What does the inductive step prove?", "P(n) for every n", "*If P(n), then P(n + 1)", "P(0)", "P(n + 1) without any assumption"],
    ["Why is it allowed to assume P(n) in the inductive step?", "Because we have already proved it for all n", "*Because we show only that it leads to P(n + 1) ¦ Because the step is an implication, and we show only that P(n) leads to P(n + 1)", "Because the base case proves it"],
    ["Which claim is easiest to prove by contraposition?", "The sum of two even numbers is even.", "*If a·b > 100 (a, b ≥ 0), then a > 10 or b > 10.", "There's a prime greater than 100."],
    ["A pattern holds for n = 1, …, 40. What can you say about n = 41?", "It holds as well", "*Nothing certain", "It probably fails"],
    ["When do you need strong induction?", "When the claim is hard", "*When n needs several cases ¦ When the case n relies on smaller cases other than n − 1", "When there's no base case"],
    ["A recursive function on binary trees usually has…", "*an empty-tree case and a node case ¦ one case for the empty tree and one for a node, which uses the results of both subtrees", "one case for each level", "one case for leaves and one for the root"],
    ["“Is this a search tree?” fails if each node is compared only with its parent. The repair is to…", "*pass the allowed range (lo, hi) down", "compare each node with both grandparents", "sort the tree first"],
    ["Which inputs are most likely to break a plausible rule about lists? Choose all.", "*The empty list", "*A list with all elements equal", "*A list with one element", "A list like the one in your example"],
    ["What makes a slow, simple solution valuable?", "It's always fast enough", "*It can check a clever one ¦ It can serve as the judge when you attack a clever solution with random inputs", "It uses less memory"],
  ]),
]);
