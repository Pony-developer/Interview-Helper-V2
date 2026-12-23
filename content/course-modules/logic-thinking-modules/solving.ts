import { js, lecture, module_, practice, quiz } from "./shared";

export const problemSolving = module_("problem-solving", "Problem solving", [
  lecture("four-steps", "Four steps for a problem without a method"),
  practice("problem-solving-practice", "Practice: think before you calculate", [
    {
      kind: "order",
      instructions: "A new task: “Find the user who was online the longest.” Put the steps in a sensible order. One doesn't belong.",
      items: [
        {
          lines: [
            "Ask what “online the longest” means: one session, or all sessions together?",
            "Work through an example with three users by hand.",
            "Say in a few sentences how the program will do it.",
            "Write the code.",
            "Test empty input, a session that hasn't ended, and two users with the same time.",
            "Note the key idea in one sentence.",
          ],
          extra: ["Choose the fastest programming language."],
        },
      ],
    },
    {
      kind: "answer",
      instructions: "Every one of these has a tempting wrong answer. Check yours against the conditions.",
      items: [
        { prompt: "A log file doubles in size every hour. After 24 hours the disk is full. After how many hours was it half full?", answers: ["23"], why: "Go backwards: one hour before the end." },
        { prompt: "A cable and an adapter cost $11 together. The cable costs $10 more than the adapter. What does the adapter cost, in dollars?", answers: ["0.5", "0.50", "$0.50", "50 cents"], why: "If it cost 1, the cable would cost 11 and both together 12." },
        { prompt: "4 workers process 4 jobs in 4 minutes. How many minutes do 40 workers need for 40 jobs?", answers: ["4"], why: "One worker needs 4 minutes for one job." },
        { prompt: "A number is multiplied by 3, then 5 is subtracted, then the result is divided by 2. That gives 8. What was the number?", answers: ["7"], why: "Undo in reverse order: 16, 21, 7." },
      ],
    },
    {
      kind: "answer",
      instructions: "Start with small cases.",
      items: [
        { prompt: "What is the last digit of 7¹⁰⁰?", answers: ["1"], why: "7, 9, 3, 1, 7, 9, 3, 1, … The pattern has length 4, and 100 is divisible by 4." },
        { prompt: "How many squares of all sizes are there on a 4 × 4 board?", answers: ["30"], why: "By cases: 16 of size 1, 9 of size 2, 4 of size 3, 1 of size 4." },
        { prompt: "8 people shake hands, each pair once. How many handshakes?", answers: ["28"], why: "8 · 7 / 2." },
        { prompt: "The list [6, 0, 2, 5, 1, 3] contains the numbers 0 … 6 except one. Which is missing? (Try it with a sum.)", answers: ["4"], why: "21 − 17." },
      ],
    },
  ]),
  lecture("decomposition", "Decomposition"),
  practice("decomposition-practice", "Practice: cut it into parts", [
    {
      kind: "order",
      instructions: "A release plan. Put the tasks in an order that respects the dependencies. Several orders are right.",
      items: [
        {
          prompt: "The API needs the schema. The page needs the design and the API. The end-to-end test needs the page. The announcement needs the end-to-end test.",
          lines: ["database schema", "design", "API", "page", "end-to-end test", "announcement"],
          before: [[1, 3], [2, 4], [3, 4], [4, 5], [5, 6]],
        },
      ],
    },
    {
      kind: "answer",
      instructions: "The same plan, with durations in days: schema 2, design 1, API 3, page 4, end-to-end test 1, announcement 1.",
      items: [
        { prompt: "How many days does one person need?", answers: ["12"] },
        { prompt: "How many days are needed at least, with as many people as you like?", answers: ["11"], why: "The longest chain: 2 + 3 + 4 + 1 + 1. Only the design can run in parallel." },
        { prompt: "The API becomes one day faster. How many days does the plan take now?", answers: ["10"] },
        { prompt: "Instead, the design becomes twice as slow (2 days). How many days does the original plan take?", answers: ["11"], why: "The design isn't on the critical path: it still has time to spare." },
      ],
    },
    {
      kind: "sort",
      instructions: "Decide in pure functions, act at the edge. Where does each piece belong?",
      groups: [
        { id: "pure", label: "Pure: calculate and decide" },
        { id: "edge", label: "Edge: read or change the world" },
      ],
      items: [
        { text: "Which users get a reminder, given the list and the date?", group: "pure" },
        { text: "Sending the email", group: "edge" },
        { text: "Reading the current time", group: "edge", why: "Pass the time in as an argument, and the rest stays pure." },
        { text: "The text of the message for a given user", group: "pure" },
        { text: "Loading the users from the database", group: "edge" },
        { text: "The price after the discount", group: "pure" },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose the better cut.",
      items: [
        { prompt: "You have two weeks for a small shop. What do you build first?", options: ["All database tables", "One product that can be shown, put into the cart and paid for, without design", "The complete design", "The administration area"], answer: 1 },
        { prompt: "Two parts of a program call each other in both directions and share eight variables. What does that tell you?", options: ["They need a third part between them", "The cut goes through the middle of one thing", "They are well integrated"], answer: 1 },
        { prompt: "One part of the project uses a technology nobody on the team knows. When do you work on it?", options: ["At the end, when the rest is safe", "At the beginning, in a small experiment", "When there's time"], answer: 1 },
      ],
    },
  ]),
  lecture("working-backwards", "Special cases, backwards, invariants"),
  lecture("abstraction", "Abstraction and analogy"),
  practice("patterns-practice", "Practice: strip the story", [
    {
      kind: "match",
      instructions: "Which known problem hides behind the story?",
      pairs: [
        { left: "The fewest moves to solve a sliding puzzle", right: "shortest path (BFS)" },
        { left: "In which order can the services be started?", right: "topological sort" },
        { left: "Are all brackets in the template closed correctly?", right: "stack" },
        { left: "The smallest server size that survives the load test", right: "binary search on the answer" },
        { left: "Which features give the most value within 20 days of work?", right: "knapsack" },
        { left: "The 10 slowest requests out of a billion", right: "heap" },
      ],
      extra: ["two pointers", "string matching"],
    },
    {
      kind: "answer",
      instructions: "Work backwards, or look for an invariant.",
      items: [
        { prompt: "Two players take 1, 2 or 3 matches in turn. Whoever takes the last one wins. There are 21 matches. How many must the first player take to be sure of winning?", answers: ["1"], why: "Leave a multiple of 4. Backwards: whoever faces 4 loses, so does whoever faces 8, 12, …" },
        { prompt: "A knight on a chessboard makes 7 moves, starting from a white square. What colour is the square it ends on?", answers: ["black", "dark"], why: "Each move changes the colour." },
        { prompt: "Two corners of a chessboard, a1 and h8, are removed. Can 31 dominoes cover the rest? (yes or no)", answers: ["no"] },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "You have similar code for products and for customers. When is it best to extract a common function?", options: ["At once: duplication is always bad", "When a third case shows what really varies, and both change for the same reasons", "Never"], answer: 1 },
        { prompt: "“A codebase is like a garden, so it must be weeded every week.” How good is the argument?", options: ["It proves the point", "It explains an idea, but the comparison proves nothing about the frequency", "It's false, because code isn't alive"], answer: 1 },
        { prompt: "`for (const o of orders) print(o.customer.name)` takes 20 seconds. Where do you look first?", options: ["At the loop syntax", "One level below: at the SQL that's really sent", "At the printer"], answer: 1 },
      ],
    },
  ]),
  js({
    slug: "water-jugs",
    title: "Practice: the water jugs as a graph",
    starter: `function measure(a, b, goal) {
  return -1;
}

console.log(measure(3, 5, 4));
console.log(measure(3, 5, 5), measure(3, 5, 1), measure(3, 5, 0));
console.log(measure(6, 9, 4));
console.log(measure(7, 11, 6));
console.log([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((g) => measure(6, 9, g) !== -1).join(" "));
`,
    solution: `function measure(a, b, goal) {
  let level = [[0, 0]];
  const seen = new Set(["0,0"]);
  for (let steps = 0; level.length > 0; steps++) {
    if (level.some(([x, y]) => x === goal || y === goal)) return steps;
    const next = [];
    for (const [x, y] of level) {
      const toB = Math.min(x, b - y);
      const toA = Math.min(y, a - x);
      for (const state of [[a, y], [x, b], [0, y], [x, 0], [x - toB, y + toB], [x + toA, y - toA]]) {
        if (!seen.has(state.join())) {
          seen.add(state.join());
          next.push(state);
        }
      }
    }
    level = next;
  }
  return -1;
}

console.log(measure(3, 5, 4));
console.log(measure(3, 5, 5), measure(3, 5, 1), measure(3, 5, 0));
console.log(measure(6, 9, 4));
console.log(measure(7, 11, 6));
console.log([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((g) => measure(6, 9, g) !== -1).join(" "));
`,
    expectedOutput: "6\n1 4 0\n-1\n10\n3 6 9\n",
  }),
  quiz("solving-quiz", "Quiz: problem solving", [
    ["What are Pólya's four steps, in order?", "*Understand, plan, carry out, look back", "Plan, understand, carry out, test", "Understand, code, test, optimise"],
    ["You're stuck on a task. What is usually the most promising first move?", "Search for the solution on the internet", "*Solve a small example by hand and watch what you do", "Start coding and see where it leads"],
    ["One of the conditions of a task hasn't been used in your solution. What does that suggest?", "*You may have missed something ¦ You may have missed something: conditions are rarely there by accident", "The condition is a decoy", "The solution is especially elegant"],
    ["Which plan reduces the risk most?", "First the easy parts, to make progress", "*First a thin version that goes through all parts", "First the database, then the API, then the interface"],
    ["Tasks: A (3 days), B (2, needs A), C (4), D (1, needs B and C). What is the shortest possible time with enough people?", "10", "*6", "5", "7"],
    ["To undo “open the file, lock it, write”, in which order do you clean up?", "Close, then unlock", "*Unlock, then close", "The order doesn't matter"],
    ["Which statement about abstraction is true?", "It hides details, so you never need to know them", "*It leaves out what doesn't matter for the question at hand", "The more general, the better"],
    ["Why does a sorted copy of the input often help?", "It takes less memory", "*Related things become neighbours ¦ It puts things that belong together next to each other", "Sorted lists have no duplicates"],
    ["21 matches, each player takes 1–3, the last match wins. Which numbers do you want to leave to your opponent?", "Odd numbers", "Multiples of 3", "*Multiples of 4"],
    ["“Fix one, solve the rest” means…", "correct one bug at a time", "*try each choice for one part and solve the rest ¦ choose a value for one part of the answer, solve the simpler remaining problem, and try all choices", "solve the hardest part and guess the others"],
  ]),
]);
