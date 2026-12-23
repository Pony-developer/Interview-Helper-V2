import { js, lecture, module_, practice, quiz } from "./shared";

const SIM_HEAD = `// A random generator with a fixed seed: every run gives the same numbers in [0, 1)
let seed = 42;
function random() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
`;
const SIM_TAIL = `const between = (x, lo, hi) => (x >= lo && x <= hi ? "ok" : "not plausible: " + x);
console.log("a fair coin:", between(estimate(() => random() < 0.5, 20000), 0.48, 0.52));
console.log("23 people:", between(estimate(() => sharedBirthday(23), 20000), 0.48, 0.54));
console.log("50 people:", between(estimate(() => sharedBirthday(50), 20000), 0.95, 0.985));
console.log("doors, stay:", between(estimate(() => threeDoors(false), 20000), 0.31, 0.36));
console.log("doors, change:", between(estimate(() => threeDoors(true), 20000), 0.64, 0.69));
console.log("false alarms:", between(falseAlarmShare(300000), 0.93, 0.97));
`;

export const probability = module_("probabilistic-thinking", "Probabilistic thinking", [
  lecture("probability-basics", "Probability without fear"),
  practice("probability-practice", "Practice: probabilities", [
    {
      kind: "answer",
      instructions: "Calculate.",
      items: [
        { prompt: "A server fails on a given day with a probability of 1%. How likely is it that at least one of 100 independent servers fails?", range: [62, 65], unit: "%", why: "1 − 0.99¹⁰⁰ ≈ 63%." },
        { prompt: "A page needs 10 services; each is available 99.9% of the time, independently. How available is the page?", range: [98.9, 99.1], unit: "%", why: "0.999¹⁰ ≈ 99.0%." },
        { prompt: "Two independent servers are each available 99% of the time. One is enough. How available is the pair?", answers: ["99.99", "99.99%"], why: "1 − 0.01²." },
        { prompt: "A request fails in 10% of cases, independently. How likely is it that three attempts in a row all fail?", range: [0.099, 0.101], unit: "%" },
        { prompt: "An error happens once in a million requests. You have 50 million requests a day. How many errors a day do you expect?", answers: ["50"] },
        { prompt: "A fair coin has shown heads five times in a row. How likely is heads on the next throw?", answers: ["50", "50%", "0.5", "1/2"], unit: "%" },
      ],
    },
    {
      kind: "answer",
      instructions: "Pairs, and what we know already.",
      items: [
        { prompt: "How many different pairs can be formed from 10 people?", answers: ["45"], why: "10 · 9 / 2." },
        { prompt: "Random IDs with 1,000,000 possible values. After about how many IDs does a collision become likely (50%)?", range: [900, 1500], why: "About 1.2 · √1,000,000 = 1,200." },
        { prompt: "Of 200 requests, 50 come from phones; 10 of those fail. In total, 20 requests fail. How likely is it that a request from a phone fails?", answers: ["20", "20%", "0.2"], unit: "%", why: "10 / 50." },
        { prompt: "And how likely is it that a failed request came from a phone?", answers: ["50", "50%", "0.5"], unit: "%", why: "10 / 20: another question, another number." },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose.",
      items: [
        { prompt: "You choose one of 100 doors. The host, who knows where the prize is, opens 98 others, all empty. Should you change to the last one?", options: ["It makes no difference: 50 to 50", "Yes: it wins in 99 of 100 cases", "No: the first choice is usually right"], answer: 1 },
        { prompt: "Two “independent” servers stand in the same rack and use the same certificate. What does the calculation 1% · 1% describe?", options: ["The chance that both are down", "A lower limit that's far too optimistic", "An upper limit"], answer: 1, why: "A shared cause makes them fail together." },
      ],
    },
  ]),
  lecture("bayes", "Evidence and base rates"),
  practice("bayes-practice", "Practice: how much is the alarm worth?", [
    {
      kind: "table",
      instructions: "**A spam filter.** 20% of all messages are spam. The filter marks 90% of the spam, and by mistake 5% of the normal messages. Take 10,000 messages.",
      columns: ["", "spam", "normal", "total"],
      rows: [
        ["messages", "[[2000]]", "[[8000]]", "10,000"],
        ["marked", "[[1800]]", "[[400]]", "[[2200]]"],
        ["not marked", "[[200]]", "[[7600]]", "[[7800]]"],
      ],
      why: "1,800 of 2,200 marked messages are spam: about 82%.",
    },
    {
      kind: "table",
      instructions: "**A flaky test.** 5% of all changes contain a bug. The test turns red for every change with a bug, and also for 10% of the good ones. Take 1,000 changes.",
      columns: ["", "with a bug", "good", "total"],
      rows: [
        ["changes", "[[50]]", "[[950]]", "1,000"],
        ["red", "[[50]]", "[[95]]", "[[145]]"],
      ],
    },
    {
      kind: "answer",
      instructions: "Read it off.",
      items: [
        { prompt: "The test is red. How likely is it that the change contains a bug?", range: [34, 35], unit: "%", why: "50 / 145." },
        { prompt: "The test is repeated for a red change and is red again. (The false alarms are independent.) How likely is a bug now?", range: [83, 85], unit: "%", why: "Of the 95 good ones, 9.5 are red twice. 50 / 59.5." },
        { prompt: "The test is green. How likely is a bug?", answers: ["0", "0%"], unit: "%" },
      ],
    },
    {
      kind: "choice",
      instructions: "How strong is the evidence?",
      items: [
        { prompt: "Which observation supports “the memory leak is in the image cache” most?", options: ["Memory usage is high.", "Memory grows by exactly the size of each new image, and not on pages without images.", "The image cache was changed last year.", "Users complain about slowness."], answer: 1, why: "It's what you'd expect if the hypothesis is right, and very surprising if it's wrong." },
        { prompt: "A detector is right in 99% of cases, and the event happens once in 100,000. The alarm sounds. What's most likely?", options: ["A real event", "A false alarm", "Both are equally likely"], answer: 1 },
        { prompt: "“It can't be the database.” What is wrong with this sentence, seen from Bayes' theorem?", options: ["Nothing", "With a probability of 0, no evidence could change the opinion any more", "Databases often fail"], answer: 1 },
      ],
    },
  ]),
  lecture("expected-value", "Expected value and its limits"),
  lecture("estimation", "Estimating with powers of ten"),
  practice("estimation-practice", "Practice: averages and estimates", [
    {
      kind: "answer",
      instructions: "Expected values.",
      items: [
        { prompt: "95% of requests hit the cache and take 2 ms; the others take 42 ms. What is the average?", answers: ["4"], unit: "ms", why: "1.9 + 2.1." },
        { prompt: "Something works with a probability of 25% per attempt. How many attempts do you need on average?", answers: ["4"] },
        { prompt: "You drive 60 km at 30 km/h and back at 60 km/h. What is the average speed?", answers: ["40"], unit: "km/h", why: "120 km in 3 hours." },
        { prompt: "Plan A costs 2 hours, with a 10% risk of an additional 30 hours. Plan B costs 4 hours without risk. How many hours does plan A cost on average?", answers: ["5"], unit: "hours" },
        { prompt: "Three teams finish on time with 80% each, independently. How likely is it that all three do?", range: [51, 51.5], unit: "%", why: "0.8³ = 51.2%. A project ends with its slowest part." },
      ],
    },
    {
      kind: "answer",
      instructions: "Estimate: the order of magnitude counts.",
      items: [
        { prompt: "How many seconds are there in a year?", range: [3e7, 3.3e7], unit: "seconds" },
        { prompt: "How many years are a billion seconds?", range: [28, 35], unit: "years", why: "10⁹ / (3.15 · 10⁷) ≈ 32." },
        { prompt: "10 million requests per day: how many per second on average?", range: [100, 130], unit: "per second", why: "10⁷ / 86,400 ≈ 116." },
        { prompt: "50,000 requests per second at peak. One server manages 500, and should run at 70% at most. How many servers?", range: [130, 160], unit: "servers", why: "50,000 / 350 ≈ 143." },
        { prompt: "2,000 images per second with 200 KB each. What bandwidth is that?", range: [2.8, 3.6], unit: "Gbit/s", why: "400 MB/s · 8 = 3.2 Gbit/s." },
        { prompt: "A chat has 1 million messages a day, 300 bytes each. How much storage per year?", range: [90, 130], unit: "GB", why: "0.3 GB per day." },
      ],
    },
    {
      kind: "choice",
      instructions: "Is the average the right number?",
      items: [
        { prompt: "Nine requests take 10 ms and one takes 2 s. What do you report?", options: ["“About 209 ms.”", "“Half of them take 10 ms or less, the slowest tenth 2 s.”", "“10 ms, apart from an outlier we've removed.”"], answer: 1 },
        { prompt: "A weekly manual step has a 1% risk of irretrievably deleting the customers' data. It saves money on average. What do you do?", options: ["Do it: the expected value is positive", "Remove the risk first: over a year it adds up to 41%, and the damage can't be undone", "Do it only every two weeks"], answer: 1 },
        { prompt: "What is the best basis for the estimate “how long will this migration take?”", options: ["A careful list of what has to go well", "How long the last five migrations really took", "The date on which it's needed"], answer: 1 },
      ],
    },
  ]),
  js({
    slug: "simulate-it",
    title: "Practice: when in doubt, simulate",
    starter: `${SIM_HEAD}
function estimate(trial, n) {
  return 0;
}

function sharedBirthday(people) {
  return false;
}

function threeDoors(change) {
  return false;
}

function falseAlarmShare(n) {
  return 0;
}

${SIM_TAIL}`,
    solution: `${SIM_HEAD}
const pick = (n) => Math.floor(random() * n);

function estimate(trial, n) {
  let yes = 0;
  for (let i = 0; i < n; i++) if (trial()) yes++;
  return yes / n;
}

function sharedBirthday(people) {
  const seen = new Set();
  for (let i = 0; i < people; i++) seen.add(pick(365));
  return seen.size < people;
}

function threeDoors(change) {
  const car = pick(3);
  const choice = pick(3);
  const opened = [0, 1, 2].find((d) => d !== car && d !== choice);
  const last = change ? [0, 1, 2].find((d) => d !== choice && d !== opened) : choice;
  return last === car;
}

function falseAlarmShare(n) {
  let alarms = 0, wrong = 0;
  for (let i = 0; i < n; i++) {
    const attack = random() < 0.001;
    if (random() < (attack ? 0.99 : 0.02)) {
      alarms++;
      if (!attack) wrong++;
    }
  }
  return wrong / alarms;
}

${SIM_TAIL}`,
    expectedOutput: "a fair coin: ok\n23 people: ok\n50 people: ok\ndoors, stay: ok\ndoors, change: ok\nfalse alarms: ok\n",
  }),
  quiz("probability-quiz", "Quiz: probabilistic thinking", [
    ["How do you calculate the probability of “at least one of 50 fails”?", "50 times the probability of a single failure", "*1 minus the probability that none fails", "The probability of a single failure to the power of 50"],
    ["When may probabilities be multiplied for “A and B”?", "Always", "*When A and B are independent", "When A and B exclude each other"],
    ["How many people make a shared birthday more likely than not?", "*23", "183", "50", "366"],
    ["Random 32-bit IDs (4.3 billion values): from about how many entries is a collision likely?", "2 billion", "400 million", "*80,000"],
    ["A rare disease affects 1 in 10,000. A test is right in 99% of all cases. You test positive. How likely is the disease?", "99%", "50%", "*About 1%"],
    ["When is evidence strong?", "When it fits the hypothesis", "*When it's rare if you're wrong ¦ When it's much more likely if the hypothesis is true than if it's false", "When it was hard to get"],
    ["A test is red in 30% of all runs for no reason. It's red after you changed a comment. What's the sensible conclusion?", "*It's probably a false alarm ¦ Probably a false alarm, and the test needs repair", "The change contains a bug", "Tests aren't worth it"],
    ["1 million events per day are about…", "*12 per second", "120 per second", "1,200 per second"],
    ["A page makes 20 independent requests, each slower than the p95 in 5% of cases. How many pages contain at least one slow request?", "5%", "20%", "*64%"],
    ["When is the expected value a poor guide?", "When the decision is repeated often", "*When one possible outcome is ruin", "When the results are numbers"],
  ]),
]);
