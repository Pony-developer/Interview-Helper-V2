import { lecture, module_, practice, quiz } from "./shared";

export const fallacies = module_("fallacies-and-biases", "Fallacies and biases", [
  lecture("formal-fallacies", "Formal fallacies"),
  practice("formal-fallacies-practice", "Practice: wrong by form", [
    {
      kind: "assign",
      instructions: "Destroy the argument: true premises, false conclusion.",
      items: [
        {
          prompt: "“If the key is wrong, the API answers 401. It answers 401. So the key is wrong.”",
          vars: { wrong: { label: "the key is wrong" }, a401: { label: "it answers 401" } },
          rules: [{ text: "Wrong key → 401.", f: "wrong -> a401" }, { text: "It answers 401.", f: "a401" }, { text: "The conclusion is false.", f: "!wrong" }],
          live: true,
          unique: true,
          why: "Perhaps the key is fine but has expired.",
        },
        {
          prompt: "“The fault is in the front end or in the back end. We've found one in the front end. So the back end is fine.”",
          vars: { front: { label: "a fault in the front end" }, back: { label: "a fault in the back end" } },
          rules: [{ text: "Front end or back end.", f: "front || back" }, { text: "There's one in the front end.", f: "front" }, { text: "The conclusion is false.", f: "back" }],
          live: true,
          unique: true,
        },
        {
          prompt: "“If it rains, the event is moved. If the hall is taken, it's moved. It doesn't rain. So it isn't moved.”",
          vars: { rain: { label: "it rains" }, taken: { label: "the hall is taken" }, moved: { label: "the event is moved" } },
          rules: [{ text: "Rain → moved.", f: "rain -> moved" }, { text: "Hall taken → moved.", f: "taken -> moved" }, { text: "It doesn't rain.", f: "!rain" }, { text: "The conclusion is false.", f: "moved" }],
        },
      ],
    },
    {
      kind: "sort",
      instructions: "Which form is it?",
      groups: [
        { id: "valid", label: "Valid" },
        { id: "cons", label: "Affirming the consequent" },
        { id: "ante", label: "Denying the antecedent" },
        { id: "comp", label: "From the parts to the whole" },
      ],
      items: [
        { text: "If the index is used, the query is fast. It isn't fast. So the index isn't used.", group: "valid", why: "Modus tollens." },
        { text: "If the index is used, the query is fast. It's fast. So the index is used.", group: "cons" },
        { text: "If you have a certificate, you know the basics. You have none. So you don't know them.", group: "ante" },
        { text: "Every function in the module is simple. So the module is simple.", group: "comp" },
        { text: "All releases are tagged. This commit isn't tagged. So it isn't a release.", group: "valid" },
        { text: "Good teams have short meetings. We have short meetings. So we're a good team.", group: "cons" },
        { text: "Each service answers in 50 ms. So the page, which calls 40 of them one after another, answers in 50 ms.", group: "comp" },
        { text: "If the flag is on, the button is red. The flag is off. So the button isn't red.", group: "ante" },
      ],
    },
    {
      kind: "choice",
      instructions: "Which is more probable?",
      items: [
        { prompt: "Next year…", options: ["the company moves to another cloud", "the company moves to another cloud because the current one raises its prices", "the company moves to another cloud because of the prices, after a large outage"], answer: 0, why: "Every added detail can only lower the probability." },
        { prompt: "“Every request is answered by some server. So there's a server that answers all requests.” What's wrong?", options: ["Nothing", "The order of the quantifiers was swapped", "The premise is false"], answer: 1 },
      ],
    },
  ]),
  lecture("informal-fallacies", "Informal fallacies"),
  practice("informal-fallacies-practice", "Practice: name it, then repair it", [
    {
      kind: "match",
      instructions: "Which fallacy is it?",
      pairs: [
        { left: "“You want fewer meetings? So you think we shouldn't talk to each other at all.”", right: "straw man" },
        { left: "“Either we use microservices, or we'll never scale.”", right: "false dilemma" },
        { left: "“We've worked on it for eight months; we can't drop it now.”", right: "sunk cost" },
        { left: "“She's a designer, so her remark about the API can be ignored.”", right: "ad hominem" },
        { left: "“Nobody has reported a leak, so there is none.”", right: "appeal to ignorance" },
        { left: "“If we skip one retro, soon there will be no process at all.”", right: "slippery slope" },
        { left: "“That wasn't real Scrum, or it would have worked.”", right: "no true Scotsman" },
      ],
      extra: ["appeal to authority"],
    },
    {
      kind: "match",
      instructions: "Which question helps the discussion along?",
      pairs: [
        { left: "“Google does it like this.”", right: "Which problem did they solve with it, and do we have that problem?" },
        { left: "“Either a rewrite or stagnation.”", right: "What would a third way look like?" },
        { left: "“We've already invested so much.”", right: "If we started today, what would we choose?" },
        { left: "“We tried that once, it doesn't work.”", right: "What was different then?" },
        { left: "“It's obviously the best practice.”", right: "What does it protect us from, and when wouldn't it help?" },
      ],
    },
    {
      kind: "choice",
      instructions: "Think twice.",
      items: [
        { prompt: "When is “nobody has found a problem” good evidence that there's none?", options: ["Always", "When somebody has looked carefully and would have found it", "Never"], answer: 1 },
        { prompt: "What is a “steel man”?", options: ["An argument that can't be refuted", "The strongest version of the position you're about to criticise", "A person who never changes their mind"], answer: 1 },
        { prompt: "A colleague's argument contains a fallacy. What do you know about their conclusion?", options: ["It's false", "It's probably false", "Nothing new"], answer: 2 },
      ],
    },
  ]),
  lecture("cognitive-biases", "Cognitive biases"),
  practice("biases-practice", "Practice: biases and countermeasures", [
    {
      kind: "match",
      instructions: "Recognise the bias.",
      pairs: [
        { left: "“It's three days, right?” After that, all estimates lie between two and four.", right: "anchoring" },
        { left: "You suspect the cache and read each log line as proof of it.", right: "confirmation bias" },
        { left: "“How could anyone fail to see that this would crash?”", right: "hindsight bias" },
        { left: "Since last week's leak, everyone suspects a leak.", right: "availability" },
        { left: "The README is clear to all who wrote the project.", right: "curse of knowledge" },
        { left: "The deployment without tests went well, so it was the right decision.", right: "outcome bias" },
        { left: "We study the graphs we have; the component without graphs isn't mentioned.", right: "streetlight effect" },
      ],
      extra: ["loss aversion"],
    },
    {
      kind: "match",
      instructions: "Which measure works against it?",
      pairs: [
        { left: "Everyone repeats the first estimate", right: "write down estimates separately, then compare" },
        { left: "You see only support for your hypothesis", right: "note beforehand what would refute it" },
        { left: "After a success, everybody “always knew it”", right: "a journal with predictions and probabilities" },
        { left: "In the meeting nobody contradicts the boss", right: "collect opinions in writing, the most senior speaks last" },
        { left: "Under stress a step is forgotten", right: "a checklist" },
      ],
      extra: ["a request to pay more attention"],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "How do you judge a decision fairly?", options: ["By its result", "By what was known at the time and how it was weighed", "By how sure the person was"], answer: 1 },
        { prompt: "Which method against biases works worst?", options: ["Random comparison", "Knowing the names of the biases and paying attention", "Fixing criteria before choosing", "A second pair of eyes"], answer: 1 },
      ],
    },
  ]),
  quiz("fallacies-quiz", "Quiz: fallacies and biases", [
    ["“If p, then q. Not p. So not q.” What is it called?", "Modus tollens", "Affirming the consequent", "*Denying the antecedent"],
    ["“All A are B. All C are B. So all C are A.” Is this valid?", "Yes", "*No ¦ No: A and C can lie in different parts of B", "Only if B is small"],
    ["Which is certainly at least as probable as the other?", "*“The import failed”, compared with “the import failed because the disk was full”", "“The import failed because the disk was full”, compared with “the import failed”"],
    ["“Our competitor uses it, so it must be good.” What is the weak point?", "The premise is false", "*They may differ from us ¦ Nothing is said about whether their situation is like ours", "It's a formal fallacy"],
    ["Eight months have been spent on a project. What counts for the decision to go on?", "The eight months", "*Future costs and benefits ¦ Future costs and benefits, compared with the alternatives", "How much is still in the budget"],
    ["What do you call an attack on a caricature of the other's opinion?", "Steel man", "*Straw man", "Red herring"],
    ["How do you reduce anchoring in estimates?", "By starting with the most experienced person", "*By revealing silent estimates together ¦ By having everyone estimate in silence and revealing the numbers together", "By taking the average of the first two"],
    ["A careful decision ended badly. What follows?", "The decision was bad", "*Nothing for certain ¦ Nothing for certain: judge it by what was known then", "Next time, decide by instinct"],
    ["A formal fallacy in a colleague's argument shows that…", "*the conclusion doesn't follow ¦ the conclusion doesn't follow from the premises", "the conclusion is false", "the colleague wants to deceive"],
    ["What helps best against confirmation bias?", "*Trying to refute your idea ¦ Looking actively for an observation that would refute your idea", "Collecting more support", "Being more careful"],
  ]),
]);
