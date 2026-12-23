import { lecture, module_, practice, quiz } from "./shared";

export const reasoningAtWork = module_("reasoning-at-work", "Reasoning at work", [
  lecture("structure-of-arguments", "The structure of an argument"),
  lecture("reasoning-in-review", "Reasoning in code reviews"),
  practice("arguments-practice", "Practice: argue so that others can check", [
    {
      kind: "match",
      instructions: "The parts of an argument. The topic: an index on `orders.user_id`.",
      pairs: [
        { left: "We should add an index on `orders.user_id`.", right: "claim" },
        { left: "The query reads 9 million rows and takes 4 s.", right: "grounds" },
        { left: "An index lets the database go straight to the matching rows.", right: "warrant" },
        { left: "…unless most of the rows belong to one user.", right: "rebuttal: the limits" },
        { left: "almost certainly", right: "qualifier: how sure" },
      ],
    },
    {
      kind: "order",
      instructions: "Put the message into an order that works for a busy reader. One sentence doesn't belong.",
      items: [
        {
          lines: [
            "I suggest that we move the import to a separate service this month.",
            "The import slows down the shop: at 9:00 the p95 rises from 200 to 900 ms.",
            "It also needs 12 GB of memory, the shop only 1 GB.",
            "The price is one more service to operate, about a day a month by my estimate.",
            "If nobody objects by Thursday, I'll start with a prototype.",
          ],
          extra: ["Besides, I never liked the old import anyway."],
          before: [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]],
          why: "Claim, reasons, the best objection, next step. The two reasons may be swapped.",
        },
      ],
    },
    {
      kind: "sort",
      instructions: "What is the dispute about? That decides what settles it.",
      groups: [
        { id: "fact", label: "Facts: measure" },
        { id: "word", label: "Words: define" },
        { id: "pred", label: "Predictions: try it out" },
        { id: "value", label: "Values: someone decides" },
      ],
      items: [
        { text: "“The page is slow on phones.” – “No, it isn't.”", group: "fact" },
        { text: "“The task is done.” – “But it hasn't been deployed!”", group: "word" },
        { text: "“Users will switch to the new editor by themselves.” – “They won't.”", group: "pred" },
        { text: "“Better to ship later and safely.” – “Better soon, and correct it afterwards.”", group: "value" },
        { text: "“That's legacy code.” – “It's only two years old.”", group: "word" },
        { text: "“Most errors come from the import.” – “From the API.”", group: "fact" },
      ],
    },
    {
      kind: "choice",
      instructions: "Which review comment helps most?",
      items: [
        { prompt: "In the code: `const first = list[0].name;`", options: ["“This is unsafe.”", "“If `list` is empty, `list[0]` is `undefined`, and this line throws. Can the search return nothing?”", "“Best practice is to use optional chaining.”", "“I'd have done it differently.”"], answer: 1 },
        { prompt: "You find `await sleep(200); // don't remove`. What do you do?", options: ["Remove it: sleeping is bad style", "Leave it for ever", "Find out why it's there, then remove it or write the reason next to it", "Reduce it to 100"], answer: 2 },
        { prompt: "The team has decided against your proposal after an honest discussion. What now?", options: ["Raise it again at every opportunity", "Support the decision, and reopen it if there are new facts", "Build your version on the side"], answer: 1 },
      ],
    },
  ]),
  lecture("decisions", "Decisions"),
  practice("decisions-practice", "Practice: decide well", [
    {
      kind: "sort",
      instructions: "How much time does the decision deserve?",
      groups: [
        { id: "fast", label: "Decide quickly, correct later" },
        { id: "slow", label: "Take your time" },
      ],
      items: [
        { text: "The name of an internal function", group: "fast" },
        { text: "The format of IDs in a public API", group: "slow" },
        { text: "The colour of a button, behind a feature flag", group: "fast" },
        { text: "Deleting old customer data for good", group: "slow" },
        { text: "Which of two similar libraries, hidden behind a small interface of our own", group: "fast" },
        { text: "The database for the core of the system", group: "slow" },
      ],
    },
    {
      kind: "table",
      instructions: "Fill in the weighted totals.",
      columns: ["", "weight", "Option A", "Option B", "Option C"],
      rows: [
        ["solves our problem", "5", "4", "5", "3"],
        ["easy to maintain", "3", "4", "2", "5"],
        ["quick to introduce", "2", "3", "2", "5"],
        ["**total**", "", "[[38]]", "[[35]]", "[[40]]"],
      ],
      why: "38 and 40 are practically equal, since the ratings are estimates. The interesting question is: is C, which solves the problem only moderately, really good enough?",
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "Option A has the highest total, but its licence forbids commercial use. What does the matrix need?", options: ["A row “licence” with weight 10", "Nothing", "The licence as a condition: A is out, whatever its total"], answer: 2 },
        { prompt: "Which question brings out the risks of a plan most honestly?", options: ["“Is there anything against it?”", "“Imagine that it has failed a year from now. Why?”", "“Are we all agreed?”"], answer: 1 },
        { prompt: "What belongs in an architecture decision record? Choose all.", options: ["The context at the time", "The rejected options, with reasons", "The consequences, also the unpleasant ones", "The names of those who were against it"], answer: [0, 1, 2] },
        { prompt: "Without an experiment you'd choose wrongly with 40%, which would cost 30 days. The experiment costs 2 days and gives a certain answer. Is it worth it?", options: ["Yes: it saves 12 days on average", "No: it costs 2 days", "It can't be calculated"], answer: 0 },
      ],
    },
  ]),
  lecture("systems-thinking", "Systems and second-order effects"),
  practice("systems-practice", "Practice: and then what?", [
    {
      kind: "table",
      instructions: "Loops. Count the arrows marked with − (more leads to less). An even number: the loop reinforces itself. Odd: it balances itself.",
      columns: ["loop", "number of −", "kind"],
      rows: [
        ["load → (+) response time → (+) reloads by users → (+) load", "[[0]]", "{{*reinforcing/balancing}}"],
        ["load per server → (+) number of servers → (−) load per server", "[[1]]", "{{reinforcing/*balancing}}"],
        ["time pressure → (−) tests → (−) errors → (+) time pressure", "[[2]]", "{{*reinforcing/balancing}}"],
        ["length of the queue → (+) rejected requests → (−) length of the queue", "[[1]]", "{{reinforcing/*balancing}}"],
      ],
    },
    {
      kind: "match",
      instructions: "And then what? Match the measure with its likely second effect.",
      pairs: [
        { left: "Clients retry failed requests at once, without limit", right: "a small outage becomes a big one" },
        { left: "A bonus for each closed ticket", right: "tickets are split up and closed too early" },
        { left: "Passwords must be changed every 30 days", right: "people add a number that goes up" },
        { left: "100% test coverage is compulsory", right: "tests that run code but check nothing" },
      ],
      extra: ["costs fall permanently"],
    },
    {
      kind: "answer",
      instructions: "Queues: the waiting time is u / (1 − u) units of work at a utilisation of u.",
      items: [
        { prompt: "What is it at u = 50%?", answers: ["1"] },
        { prompt: "And at 90%?", answers: ["9"] },
        { prompt: "By what factor does it grow when the utilisation rises from 80% to 95%?", range: [4.7, 4.8], why: "19 / 4 = 4.75." },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "Writing code takes 2 days, review 3, testing 1. Work piles up before the review. A new tool halves the time for writing code. What changes?", options: ["Tasks are finished twice as fast", "The pile before the review grows", "Testing becomes the bottleneck"], answer: 1 },
        { prompt: "An autoscaler reacts 5 minutes late and swings between too few and too many servers. What helps?", options: ["Stronger reactions", "Smaller steps or a shorter delay", "Measuring less often"], answer: 1 },
        { prompt: "The number of closed tickets becomes a target. Which second number keeps it honest?", options: ["The number of opened tickets", "The number of reopened tickets", "The number of employees"], answer: 1 },
      ],
    },
  ]),
  quiz("atwork-quiz", "Quiz: reasoning at work", [
    ["What is the *warrant* of an argument?", "The evidence", "*The link from evidence to claim ¦ The reason why the evidence supports the claim", "The person who guarantees it"],
    ["In which order does a busy reader need your proposal?", "History, analysis, options, conclusion", "*Conclusion, main reasons, best objection, next step", "Details first, so that nobody can contradict"],
    ["Two people argue whether a system is “scalable”. What do you do first?", "Measure", "*Define it ¦ Ask what each of them means by it", "Vote"],
    ["What is the strongest form of criticism in a code review?", "*An input that breaks it ¦ A concrete input for which the code does the wrong thing", "A link to a style guide", "Your experience"],
    ["What does “Chesterton's fence” recommend?", "Never change old code", "*First learn why it's there ¦ Find out why something is there before you remove it", "Build fences around modules"],
    ["Which decisions deserve the most care?", "Those that many people have an opinion on", "*Those with a large effect that are hard to undo", "All of them equally"],
    ["A decision matrix gives 41 : 40. What does it say?", "Take the first option", "The second is worse", "*They're about equal ¦ The options are about equal; look at what the criteria don't cover"],
    ["Slow answers → people reload → more load → slower answers. What kind of loop is it?", "*Reinforcing", "Balancing", "Not a loop"],
    ["Goodhart's law says:", "What can't be measured can't be improved", "*A measure used as a target goes bad ¦ A measure that becomes a target stops being a good measure", "Every measurement contains errors"],
    ["Where should you improve a process first?", "Where it's easiest", "*At the bottleneck", "At the beginning"],
  ]),
]);
