import { lecture, module_, practice, quiz } from "./shared";

const FIRST_RULES = ["mp", "mt", "hs", "ds", "simp", "conj", "add"];

export const argumentsAndProof = module_("arguments-and-proof", "Arguments and proof", [
  lecture("validity-and-soundness", "Valid arguments and sound ones"),
  practice("validity-practice", "Practice: find the counterexample", [
    {
      kind: "assign",
      instructions: "These arguments are invalid. Prove it: find a situation where the premises are true and the conclusion is false.",
      items: [
        {
          prompt: "If the config is broken, the service doesn't start. The service hasn't started. So the config is broken.",
          vars: { broken: { label: "the config is broken" }, starts: { label: "the service has started" } },
          rules: [{ text: "If the config is broken, the service doesn't start.", f: "broken -> !starts" }, { text: "The service hasn't started.", f: "!starts" }, { text: "The conclusion is false: the config isn't broken.", f: "!broken" }],
          live: true,
          unique: true,
          why: "Something else stopped it. This is affirming the consequent.",
        },
        {
          prompt: "If the tests fail, there's a bug. The tests don't fail. So there's no bug.",
          vars: { fail: { label: "the tests fail" }, bug: { label: "there's a bug" } },
          rules: [{ text: "If the tests fail, there's a bug.", f: "fail -> bug" }, { text: "The tests don't fail.", f: "!fail" }, { text: "The conclusion is false: there is a bug.", f: "bug" }],
          live: true,
          unique: true,
        },
        {
          prompt: "Every request goes through the proxy or the VPN. This one goes through the proxy. So it doesn't go through the VPN.",
          vars: { proxy: { label: "through the proxy" }, vpn: { label: "through the VPN" } },
          rules: [{ text: "Through the proxy or the VPN.", f: "proxy || vpn" }, { text: "Through the proxy.", f: "proxy" }, { text: "The conclusion is false.", f: "vpn" }],
          live: true,
          unique: true,
          why: "“Or” is inclusive. With “either … or, but not both” the argument would be valid.",
        },
        {
          prompt: "If the cache is on, pages are fast. If the CDN is on, pages are fast. Pages are fast. So the cache or the CDN is on.",
          vars: { cache: {}, cdn: {}, fast: {} },
          rules: [{ text: "Cache on → fast.", f: "cache -> fast" }, { text: "CDN on → fast.", f: "cdn -> fast" }, { text: "Pages are fast.", f: "fast" }, { text: "The conclusion is false.", f: "!(cache || cdn)" }],
          unique: true,
        },
      ],
    },
    {
      kind: "sort",
      instructions: "Valid or not? Judge only the form.",
      groups: [
        { id: "valid", label: "Valid" },
        { id: "invalid", label: "Invalid" },
      ],
      items: [
        { text: "All servers in Mars are cold. This server is in Mars. So it's cold.", group: "valid", why: "The premises may be false; the form is fine." },
        { text: "If it's a race condition, it disappears under the debugger. It disappears under the debugger. So it's a race condition.", group: "invalid" },
        { text: "If the lock is held, the job waits. The job isn't waiting. So the lock isn't held.", group: "valid", why: "Modus tollens." },
        { text: "The bug is in A or in B. It isn't in A. So it's in B.", group: "valid" },
        { text: "Some admins are developers. Some developers are testers. So some admins are testers.", group: "invalid", why: "The developers in the two sentences may be different people." },
        { text: "2 + 2 = 5, so 2 + 2 = 5 or the Moon is made of cheese.", group: "valid", why: "Addition. It isn't sound, though." },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "“We should rewrite the service in Go, because Go is fast.” Which hidden premise makes the argument valid, without making it silly?", options: ["Everything must be written in Go.", "Go is the best language.", "The service should be written in a fast language, and it isn't now.", "The team likes Go."], answer: 2 },
        { prompt: "An argument is valid, but its conclusion is clearly false. What follows?", options: ["The argument isn't really valid", "At least one premise is false", "All premises are false", "Nothing"], answer: 1 },
      ],
    },
  ]),
  lecture("rules-of-inference", "Rules of inference"),
  practice("inference-practice", "Practice: your first proofs", [
    {
      kind: "match",
      instructions: "Name the step.",
      pairs: [
        { left: "The column would exist if the migration had run. It doesn't. So the migration didn't run.", right: "modus tollens" },
        { left: "Either the client or the proxy adds the header. The client doesn't. So the proxy does.", right: "disjunctive syllogism" },
        { left: "If the token expires, we refresh it. The token has expired. So we refresh it.", right: "modus ponens" },
        { left: "An update clears the cache. Clearing the cache slows the next request. So an update slows the next request.", right: "hypothetical syllogism" },
      ],
      extra: ["addition", "affirming the consequent"],
    },
    {
      kind: "proof",
      instructions: "Prove the goal. Only the simplest rules are offered.",
      items: [
        { prompt: "One step.", premises: ["D -> M", "!M"], goal: "!D", rules: FIRST_RULES, solution: [{ f: "!D", rule: "mt", refs: [1, 2] }] },
        {
          prompt: "The feature F turns on the new checkout N, which labels orders with V. This order has no label, or it's from the archive A. It isn't from the archive.",
          premises: ["F -> N", "N -> V", "!V || A", "!A"],
          goal: "!F",
          rules: FIRST_RULES,
          solution: [
            { f: "!V", rule: "ds", refs: [3, 4] },
            { f: "!N", rule: "mt", refs: [2, 5] },
            { f: "!F", rule: "mt", refs: [1, 6] },
          ],
        },
        {
          prompt: "Take apart, then put together.",
          premises: ["A && B", "B -> C"],
          goal: "C && A",
          rules: FIRST_RULES,
          solution: [
            { f: "B", rule: "simp", refs: [1] },
            { f: "C", rule: "mp", refs: [2, 3] },
            { f: "A", rule: "simp", refs: [1] },
            { f: "C && A", rule: "conj", refs: [4, 5] },
          ],
        },
        {
          prompt: "You need something that isn't there yet: addition helps.",
          premises: ["P", "(P || Q) -> R"],
          goal: "R",
          rules: FIRST_RULES,
          solution: [
            { f: "P || Q", rule: "add", refs: [1] },
            { f: "R", rule: "mp", refs: [2, 3] },
          ],
        },
      ],
    },
  ]),
  lecture("formal-proofs", "Formal proofs"),
  practice("proof-practice", "Practice: proofs with laws", [
    {
      kind: "proof",
      instructions: "All rules are available. A law rewrites one place per line.",
      items: [
        {
          prompt: "The example from the lecture. Can you do it without looking?",
          premises: ["A && B", "B -> C", "C -> D || !A"],
          goal: "D",
          solution: [
            { f: "B", rule: "simp", refs: [1] },
            { f: "C", rule: "mp", refs: [2, 4] },
            { f: "D || !A", rule: "mp", refs: [3, 5] },
            { f: "A", rule: "simp", refs: [1] },
            { f: "D", rule: "ds", refs: [6, 7] },
          ],
        },
        {
          prompt: "Neither the primary nor the replica answers. If the page loads, one of them has answered.",
          premises: ["!P && !R", "L -> P || R"],
          goal: "!L",
          solution: [
            { f: "!(P || R)", rule: "dem", refs: [1] },
            { f: "!L", rule: "mt", refs: [2, 3] },
          ],
        },
        {
          prompt: "Change the shape until a rule fits.",
          premises: ["P -> Q", "!Q || R"],
          goal: "!P || R",
          solution: [
            { f: "Q -> R", rule: "impl", refs: [2] },
            { f: "P -> R", rule: "hs", refs: [1, 3] },
            { f: "!P || R", rule: "impl", refs: [4] },
          ],
        },
        {
          prompt: "The rule was broken: it isn't true that a deploy implies green tests.",
          premises: ["!(D -> G)", "D -> A"],
          goal: "A && !G",
          solution: [
            { f: "D && !G", rule: "impl", refs: [1] },
            { f: "D", rule: "simp", refs: [3] },
            { f: "A", rule: "mp", refs: [2, 4] },
            { f: "!G", rule: "simp", refs: [3] },
            { f: "A && !G", rule: "conj", refs: [5, 6] },
          ],
        },
      ],
    },
    {
      kind: "table",
      instructions: "Check somebody else's proof. Is each step justified?",
      code: "1  A || B          premise\n2  A -> C          premise\n3  C               premise\n4  A               from 2, 3\n5  B               from 1\n6  A && C          from 3, 4 (if line 4 were right)\n7  C || Z          from 3",
      columns: ["line", "verdict"],
      rows: [
        ["4", "{{justified/*affirming the consequent/a part of an “or”}}"],
        ["5", "{{justified/affirming the consequent/*a part of an “or”}}"],
        ["6", "{{*justified/affirming the consequent/a part of an “or”}}"],
        ["7", "{{*justified/affirming the consequent/a part of an “or”}}"],
      ],
    },
  ]),
  lecture("conditional-proof", "Conditional proof and contradiction"),
  practice("assumptions-practice", "Practice: suppose that…", [
    {
      kind: "proof",
      instructions: "Use an assumption.",
      items: [
        {
          prompt: "Assume A and derive C.",
          premises: ["A -> B", "A && B -> C"],
          goal: "A -> C",
          solution: [
            { f: "A", rule: "assume", refs: [] },
            { f: "B", rule: "mp", refs: [1, 3] },
            { f: "A && B", rule: "conj", refs: [3, 4] },
            { f: "C", rule: "mp", refs: [2, 5] },
            { f: "A -> C", rule: "cp", refs: [] },
          ],
        },
        {
          prompt: "P leads to Q and to its opposite.",
          premises: ["P -> Q", "P -> !Q"],
          goal: "!P",
          solution: [
            { f: "P", rule: "assume", refs: [] },
            { f: "Q", rule: "mp", refs: [1, 3] },
            { f: "!Q", rule: "mp", refs: [2, 3] },
            { f: "Q && !Q", rule: "conj", refs: [4, 5] },
            { f: "!P", rule: "raa", refs: [] },
          ],
        },
        {
          prompt: "Can two threads be inside at once? If A is inside, it holds the lock (LA). The same for B. The lock can't have two owners.",
          premises: ["A -> LA", "B -> LB", "!(LA && LB)"],
          goal: "!(A && B)",
          solution: [
            { f: "A && B", rule: "assume", refs: [] },
            { f: "A", rule: "simp", refs: [4] },
            { f: "B", rule: "simp", refs: [4] },
            { f: "LA", rule: "mp", refs: [1, 5] },
            { f: "LB", rule: "mp", refs: [2, 6] },
            { f: "LA && LB", rule: "conj", refs: [7, 8] },
            { f: "(LA && LB) && !(LA && LB)", rule: "conj", refs: [9, 3] },
            { f: "!(A && B)", rule: "raa", refs: [] },
          ],
        },
        {
          prompt: "Contradictory requirements prove everything. Every order has a customer (C), and some order has none (!C). Derive M: “the Moon is made of cheese”.",
          premises: ["C", "!C"],
          goal: "M",
          solution: [
            { f: "C || M", rule: "add", refs: [1] },
            { f: "M", rule: "ds", refs: [3, 2] },
          ],
          why: "That's why a contradiction in a specification is worse than a gap.",
        },
      ],
    },
    {
      kind: "order",
      instructions: "Put the proof in order. Two lines don't belong.",
      items: [
        {
          prompt: "If n² is even, then n is even.",
          lines: ["Suppose that n isn't even.", "Then n = 2k + 1 for some integer k.", "So n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1.", "That's an odd number, so n² isn't even.", "By contraposition, if n² is even, then n is even."],
          extra: ["Suppose that n² is even and n is even.", "For example, n = 4 gives n² = 16, which is even."],
          why: "An example can't prove a statement about every n, and assuming the conclusion proves nothing.",
        },
      ],
    },
  ]),
  quiz("arguments-quiz", "Quiz: arguments and proof", [
    ["When is an argument valid?", "When its conclusion is true", "When all its premises are true", "*When its form preserves truth ¦ When its premises can't be true while its conclusion is false", "When most experts accept it"],
    ["A valid argument has a false conclusion. What do you know?", "*At least one of the premises is false", "All of the premises are false", "The argument is sound"],
    ["“If the disk is full, writes fail. Writes fail. So the disk is full.” What is this?", "Modus ponens", "Modus tollens", "*Affirming the consequent", "Denying the antecedent"],
    ["Which step is modus tollens?", "p → q, p ∴ q", "*p → q, ¬q ∴ ¬p", "p ∨ q, ¬p ∴ q", "p → q, ¬p ∴ ¬q"],
    ["A colleague gives a bad argument for using a queue. What follows about the queue?", "It's the wrong solution", "*Nothing: the conclusion may still be right", "It's probably the right solution"],
    ["From `A || B` you may derive…", "A", "B", "*`A || B || C`", "`A && B`"],
    ["You want to prove A → B. What is the usual first step?", "Assume B", "*Assume A", "Assume ¬A", "Prove A"],
    ["Which lines may you use after an assumption has been discharged?", "*Lines outside it ¦ Lines outside the block, and the result of the block", "All earlier lines", "Only the premises"],
    ["Two requirements contradict each other. Why is that dangerous in logic?", "Nothing can be derived from them", "*Anything can be derived from them ¦ Any statement at all can be derived from them", "Only the newer one counts"],
    ["You have been failing to prove a statement for an hour. What is the best next move?", "*Look for a counterexample", "Add a premise that helps", "Start again from the first line"],
  ]),
]);
