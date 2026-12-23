import { js, lecture, module_, practice, quiz } from "./shared";

const STATES_TAIL = `console.log(ways(0), ways(1), ways(2), ways(3), ways(4));
console.log(ways(60) > 1e15);
console.log(coins([1, 3, 4], 6), coins([1, 5, 10], 27), coins([4, 6], 9), coins([2], 0));
console.log(robber([2, 7, 9, 3, 1]), robber([5, 1, 1, 5]), robber([-3, -1]), robber([]));
console.log(edits("logic", "magic"), edits("", "abc"), edits("same", "same"), edits("kitten", "sitting"));
`;

export const algorithmicThinking = module_("algorithmic-thinking", "Algorithmic thinking", [
  lecture("brute-force-to-insight", "From brute force to insight"),
  practice("insight-practice", "Practice: find the waste", [
    {
      kind: "match",
      instructions: "What's wasted, and what removes the waste?",
      pairs: [
        { left: "For each order the program searches the whole list of customers", right: "a map from id to customer" },
        { left: "For each of 10,000 date ranges, the sales are added up again", right: "prefix sums" },
        { left: "For each window of 7 days, the average is calculated from scratch", right: "a sliding window" },
        { left: "`fib(n - 1) + fib(n - 2)` calculates `fib(5)` thousands of times", right: "storing answers" },
        { left: "To find equal elements, all pairs are compared", right: "a set, or sorting" },
      ],
      extra: ["a faster processor"],
    },
    {
      kind: "table",
      instructions: "Is it fast enough? Count 10⁸ steps per second. Write the time in seconds.",
      columns: ["n", "steps", "seconds", "fast enough for a web page?"],
      rows: [
        ["10,000", "n²", "[[1]]", "{{yes/*no}}"],
        ["1,000", "n²", "[[0.01]]", "{{*yes/no}}"],
        ["100,000", "n²", "[[100]]", "{{yes/*no}}"],
        ["1,000,000", "n", "[[0.01]]", "{{*yes/no}}"],
        ["500", "n³", "[[1.25]]", "{{yes/*no}}"],
      ],
    },
    {
      kind: "table",
      instructions: "The best trade in one pass. Prices: 7, 3, 5, 1, 4. For each price, first `best = max(best, x − min)`, then `min = min(min, x)`.",
      code: "let min = Infinity, best = 0;\nfor (const x of prices) {\n  best = Math.max(best, x - min);\n  min = Math.min(min, x);\n}",
      columns: ["x", "best", "min"],
      rows: [
        ["7", "[[0]]", "[[7]]"],
        ["3", "[[0]]", "[[3]]"],
        ["5", "[[2]]", "[[3]]"],
        ["1", "[[2]]", "[[1]]"],
        ["4", "[[3]]", "[[1]]"],
      ],
    },
    {
      kind: "choice",
      instructions: "Two pointers on the sorted list [1, 3, 4, 5, 7, 11]. We look for a pair with the sum 10.",
      items: [
        { prompt: "1 + 11 = 12 is too large. Why may we discard 11 completely?", options: ["Because 11 > 10", "Because 11 is too large even with the smallest remaining number", "Because 11 is the last element"], answer: 1, why: "“11 > 10” wouldn't be a reason if there were negative numbers." },
        { prompt: "What would go wrong if the list weren't sorted?", options: ["Nothing", "The sum could be too large although another partner would fit", "The program would be slower"], answer: 1 },
      ],
    },
  ]),
  lecture("greedy", "Greedy ideas and how to test them"),
  practice("greedy-practice", "Practice: break it or prove it", [
    {
      kind: "assign",
      instructions: "The coins are 1, 3 and 4. “Always take the largest coin that fits” isn't always best. Find an amount and a better way to pay it.",
      items: [
        {
          prompt: "Greedy uses `s / 4` coins of 4 (rounded down), then of the rest as many 3s as possible, then 1s.",
          vars: { s: { label: "the amount", domain: [1, 14] }, fours: { domain: [0, 3] }, threes: { domain: [0, 4] }, ones: { domain: [0, 3] } },
          rules: [
            { text: "Your coins add up to the amount.", f: "4 * fours + 3 * threes + ones == s" },
            { text: "You use fewer coins than greedy.", f: "fours + threes + ones < (s - s % 4) / 4 + (s % 4 - (s % 4) % 3) / 3 + (s % 4) % 3" },
          ],
          live: true,
          why: "6 = 3 + 3, and 10 = 4 + 3 + 3, where greedy pays 4 + 1 + 1 and 4 + 4 + 1 + 1.",
        },
      ],
    },
    {
      kind: "choice",
      instructions: "Meetings: accept as many as possible that don't overlap. Which input breaks the rule?",
      items: [
        { prompt: "“Take the shortest first.”", options: ["[1, 3), [3, 5), [5, 7)", "[1, 5), [4, 6), [5, 9)", "[1, 9), [2, 3), [4, 5)", "[1, 2), [1, 3), [1, 4)"], answer: 1, why: "[4, 6) is the shortest and blocks both others." },
        { prompt: "“Take the one that starts first.”", options: ["[1, 3), [3, 5), [5, 7)", "[1, 5), [4, 6), [5, 9)", "[1, 9), [2, 3), [4, 5)", "[1, 2), [1, 3), [1, 4)"], answer: 2 },
      ],
    },
    {
      kind: "answer",
      instructions: "The rule “take the one that ends first” is right. Use it.",
      items: [{ prompt: "How many of these meetings can you accept? [1, 3), [2, 5), [4, 6), [5, 8), [6, 9), [8, 10), [9, 11)", answers: ["4"], why: "[1, 3), [4, 6), [6, 9), [9, 11)." }],
    },
    {
      kind: "order",
      instructions: "Put the exchange argument in order. One line doesn't belong.",
      items: [
        {
          prompt: "Some best solution contains the meeting m that ends first.",
          lines: ["Take any best solution S, and let f be its first meeting.", "Since m ends first of all, m ends no later than f.", "All other meetings of S start after f has ended.", "So they start after m has ended, and don't overlap with m.", "Replace f by m: the number of meetings is the same.", "The new solution is also a best one, and it contains m."],
          extra: ["The greedy rule worked for all the examples we tried."],
        },
      ],
    },
    {
      kind: "choice",
      instructions: "A knapsack holds 10 kg. Things can't be cut. The greedy rule: the highest value per kilogram first.",
      items: [
        { prompt: "For which things does the rule fail?", options: ["6 kg for $30; 4 kg for $16", "6 kg for $30; 5 kg for $24; 5 kg for $24", "10 kg for $50; 1 kg for $4", "2 kg for $10; 3 kg for $12; 5 kg for $15"], answer: 1, why: "$30 / 6 kg = 5 per kg goes first, and then nothing fits. 24 + 24 = 48 would be better." },
      ],
    },
  ]),
  lecture("states-and-recursion", "States: thinking in subproblems"),
  js({
    slug: "states-practice",
    title: "Practice: name the state, look at the last decision",
    starter: `function ways(n) {
  if (n < 0) return 0;
  if (n === 0) return 1;
  return ways(n - 1); // and?
}

function coins(kinds, sum) {
  return -1;
}

function robber(values) {
  return 0;
}

function edits(a, b) {
  return 0;
}

${STATES_TAIL}`,
    solution: `function ways(n) {
  const w = [1];
  for (let i = 1; i <= n; i++) w[i] = w[i - 1] + (w[i - 2] ?? 0) + (w[i - 3] ?? 0);
  return w[n];
}

function coins(kinds, sum) {
  const best = [0];
  for (let s = 1; s <= sum; s++) best[s] = 1 + Math.min(...kinds.map((k) => best[s - k] ?? Infinity));
  return best[sum] === Infinity ? -1 : best[sum];
}

function robber(values) {
  let before = 0, best = 0; // the best sums without and with the previous element allowed
  for (const v of values) [before, best] = [best, Math.max(best, before + v)];
  return best;
}

function edits(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = a[i - 1] === b[j - 1] ? row[j - 1] : 1 + Math.min(row[j - 1], row[j], next[j - 1]);
    }
    row = next;
  }
  return row[b.length];
}

${STATES_TAIL}`,
    expectedOutput: "1 1 2 4 7\ntrue\n2 5 -1 0\n12 10 0 0\n2 3 0 3\n",
  }),
  lecture("lower-bounds", "Lower bounds: when to stop"),
  practice("lower-bounds-practice", "Practice: how few are enough?", [
    {
      kind: "answer",
      instructions: "How many questions or steps are needed in the worst case, if you ask perfectly?",
      items: [
        { prompt: "Guess a number from 1 to 100 with yes/no questions.", answers: ["7"], why: "2⁶ = 64 < 100 ≤ 128 = 2⁷." },
        { prompt: "27 coins, one is lighter. How many weighings on a balance?", answers: ["3"], why: "3³ = 27." },
        { prompt: "Find the largest of 32 numbers. How many comparisons?", answers: ["31"], why: "Everyone except the winner must lose once." },
        { prompt: "Sort 4 numbers by comparisons. What is the lower bound?", answers: ["5"], why: "4! = 24 orders, and 2⁴ = 16 < 24 ≤ 32 = 2⁵." },
        { prompt: "How many bits do you need to give 1,000 products different codes?", answers: ["10"] },
      ],
    },
    {
      kind: "answer",
      instructions: "Physical limits. An estimate is enough.",
      items: [
        { prompt: "Light in glass covers 200,000 km per second. What is the shortest round trip to a server 10,000 km away?", range: [95, 105], unit: "ms", why: "20,000 km / 200,000 km/s = 0.1 s." },
        { prompt: "5% of a program can't be parallelised. How many times faster can it get at most, with unlimited machines?", range: [19.9, 20.1], unit: "times", why: "1 / 0.05 (Amdahl's law)." },
        { prompt: "How long does it take at least to send 1 GB over a line with 100 Mbit/s?", range: [75, 90], unit: "seconds", why: "8,000 Mbit / 100." },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose the question that teaches you most.",
      items: [
        { prompt: "A bug is somewhere in a chain of 16 steps, each equally likely. Which check is best?", options: ["Is the data right after step 1?", "Is the data right after step 8?", "Is the data right after step 15?", "Does the last step fail?"], answer: 1, why: "Both answers are equally likely, so either halves the possibilities." },
        { prompt: "Nine coins, one lighter. What do you weigh first to need as few weighings as possible in the worst case?", options: ["4 against 4", "1 against 1", "3 against 3", "2 against 2"], answer: 2, why: "Each of the three outcomes leaves 3 coins, and one more weighing settles it. After 4 : 4, four coins can remain, and one weighing can't separate four cases." },
        { prompt: "Somebody says: “I have a comparison sort that needs n steps for every list.” What do you reply?", options: ["Let's test it", "There are n! orders, and n comparisons can tell apart only 2ⁿ of them", "It's possible with more memory"], answer: 1 },
      ],
    },
  ]),
  quiz("algorithmic-quiz", "Quiz: algorithmic thinking", [
    ["What is a brute-force solution good for? Choose all.", "*It shows that you've understood the task", "*It's a judge for a faster solution", "It's always too slow", "*It shows which work is repeated"],
    ["A task says n ≤ 20. What does this suggest?", "*Trying all subsets is acceptable", "The solution must be O(log n)", "The input is always sorted"],
    ["n = 200,000 and an O(n²) algorithm: about how many steps?", "4 · 10⁵", "4 · 10⁸", "*4 · 10¹⁰"],
    ["A greedy rule worked for 50 random inputs. What may you claim?", "It's right", "*You haven't found a counterexample yet", "It's right with 98% probability"],
    ["What does an exchange argument show?", "*Some best solution contains the greedy choice ¦ Any best solution can be changed to contain the greedy choice without getting worse", "The greedy solution is faster than all others", "Every solution contains the greedy choice"],
    ["Why does Dijkstra's algorithm fail with negative edges?", "Sums become negative", "*A finished node could still get cheaper ¦ A node that is considered finished could still be reached more cheaply", "The heap can't store negative numbers"],
    ["best(i) = the largest sum without neighbours among the first i elements. Which transition is right?", "best(i) = best(i − 1) + aᵢ", "*max(best(i − 1), best(i − 2) + aᵢ) ¦ best(i) = max(best(i − 1), best(i − 2) + aᵢ)", "best(i) = max(best(i − 1), aᵢ)"],
    ["What does the running time of dynamic programming consist of?", "*Number of states × work per state", "Number of states + depth of the recursion", "2 to the power of the number of states"],
    ["How many yes/no questions do you need at least to tell 1,000,000 possibilities apart?", "6", "10", "*20", "1000"],
    ["You reach a proven lower bound with your algorithm. What next?", "*Stop looking for a method with fewer steps under these rules", "Look for a better one", "Rewrite it in a faster language to beat the bound"],
  ]),
]);
