import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const testingGymModule: ModuleDef = {
  slug: "testing-gym",
  title: L("Practice gym: tests and test tools", "Тренажер: тести та їхні інструменти"),
  slides: [
    lecture("good-tests", L("Tests that catch bugs", "Тести, що ловлять баги")),
    jsPractice({
      slug: "kill-mutants",
      title: L("Practice: Tests that kill mutants", "Практика: Тести, що вбивають мутантів"),
      starter: `function check(grade) {
  return grade(95) === "A" && grade(10) === "F";
}

// --- don't change the code below ---
const real = (s) => {
  if (!Number.isInteger(s) || s < 0 || s > 100) throw new RangeError("bad score");
  return s >= 90 ? "A" : s >= 75 ? "B" : s >= 60 ? "C" : "F";
};
const mutants = {
  "A from 91": (s) => (s === 90 ? "B" : real(s)),
  "B from 76": (s) => (s === 75 ? "C" : real(s)),
  "C from 61": (s) => (s === 60 ? "F" : real(s)),
  "accepts 101": (s) => (s === 101 ? "A" : real(s)),
  "accepts -1": (s) => (s === -1 ? "F" : real(s)),
  "accepts 50.5": (s) => (s === 50.5 ? "F" : real(s)),
};
const safely = (fn) => {
  try {
    return check(fn);
  } catch {
    return false;
  }
};
console.log("real accepted:", safely(real));
for (const [name, mutant] of Object.entries(mutants)) console.log(name.padEnd(12), safely(mutant) ? "survived" : "killed");
`,
      solution: `function check(grade) {
  const throws = (value) => {
    try {
      grade(value);
      return false;
    } catch (e) {
      return e instanceof RangeError;
    }
  };
  const expected = [
    [100, "A"], [90, "A"], [89, "B"], [75, "B"], [74, "C"], [60, "C"], [59, "F"], [0, "F"],
  ];
  return expected.every(([score, mark]) => grade(score) === mark) && [101, -1, 50.5, NaN].every(throws);
}

// --- don't change the code below ---
const real = (s) => {
  if (!Number.isInteger(s) || s < 0 || s > 100) throw new RangeError("bad score");
  return s >= 90 ? "A" : s >= 75 ? "B" : s >= 60 ? "C" : "F";
};
const mutants = {
  "A from 91": (s) => (s === 90 ? "B" : real(s)),
  "B from 76": (s) => (s === 75 ? "C" : real(s)),
  "C from 61": (s) => (s === 60 ? "F" : real(s)),
  "accepts 101": (s) => (s === 101 ? "A" : real(s)),
  "accepts -1": (s) => (s === -1 ? "F" : real(s)),
  "accepts 50.5": (s) => (s === 50.5 ? "F" : real(s)),
};
const safely = (fn) => {
  try {
    return check(fn);
  } catch {
    return false;
  }
};
console.log("real accepted:", safely(real));
for (const [name, mutant] of Object.entries(mutants)) console.log(name.padEnd(12), safely(mutant) ? "survived" : "killed");
`,
      expectedOutput: "real accepted: true\nA from 91    killed\nB from 76    killed\nC from 61    killed\naccepts 101  killed\naccepts -1   killed\naccepts 50.5 killed\n",
    }),
    jsPractice({
      slug: "spy-function",
      title: L("Practice: A spy", "Практика: Шпигун"),
      starter: `function spy(impl = () => undefined) {
  const fn = (...args) => impl(...args);
  fn.calls = [];
  return fn;
}

const save = spy((x) => x * 2);
console.log(save(2), save(5));
console.log(save.calls, save.callCount, save.calledWith(5), save.calledWith(5, 1));
save.returns("stubbed");
console.log(save(1), save.results.map((r) => r.value));
save.throws(new Error("disk full"));
try {
  save(7);
} catch (e) {
  console.log("caught", e.message, save.results.at(-1).type);
}
save.reset();
console.log(save.callCount, save.calls);
const obj = { n: 3, get: spy(function () { return this.n; }) };
console.log(obj.get(), Number.isNaN(spy()(NaN)) || spy().calledWith(NaN), (() => { const s = spy(); s(NaN); return s.calledWith(NaN); })());
`,
      solution: `function spy(impl = () => undefined) {
  let current = impl;

  function fn(...args) {
    fn.calls.push(args);
    try {
      const value = current.apply(this, args);
      fn.results.push({ type: "return", value });
      return value;
    } catch (value) {
      fn.results.push({ type: "throw", value });
      throw value;
    }
  }

  fn.calls = [];
  fn.results = [];
  Object.defineProperty(fn, "callCount", { get: () => fn.calls.length });
  fn.calledWith = (...expected) =>
    fn.calls.some((args) => args.length === expected.length && args.every((a, i) => Object.is(a, expected[i])));
  fn.returns = (value) => {
    current = () => value;
    return fn;
  };
  fn.throws = (error) => {
    current = () => {
      throw error;
    };
    return fn;
  };
  fn.reset = () => {
    fn.calls = [];
    fn.results = [];
  };
  return fn;
}

const save = spy((x) => x * 2);
console.log(save(2), save(5));
console.log(save.calls, save.callCount, save.calledWith(5), save.calledWith(5, 1));
save.returns("stubbed");
console.log(save(1), save.results.map((r) => r.value));
save.throws(new Error("disk full"));
try {
  save(7);
} catch (e) {
  console.log("caught", e.message, save.results.at(-1).type);
}
save.reset();
console.log(save.callCount, save.calls);
const obj = { n: 3, get: spy(function () { return this.n; }) };
console.log(obj.get(), Number.isNaN(spy()(NaN)) || spy().calledWith(NaN), (() => { const s = spy(); s(NaN); return s.calledWith(NaN); })());
`,
      expectedOutput: "4 10\n[ [ 2 ], [ 5 ] ] 2 true false\nstubbed [ 4, 10, 'stubbed' ]\ncaught disk full throw\n0 []\n3 false true\n",
    }),
    jsPractice({
      slug: "fake-timers",
      title: L("Practice: Fake timers", "Практика: Підробні таймери"),
      starter: `function createClock() {
  let time = 0;
  return {
    now: () => time,
    setTimeout: (fn) => fn(),
    setInterval: () => 0,
    clearTimeout: () => {},
    tick: (ms) => {
      time += ms;
    },
    pending: () => 0,
  };
}

const clock = createClock();
const log = (label) => () => console.log(\`\${clock.now()}ms \${label}\`);
clock.setTimeout(log("b"), 50);
clock.setTimeout(log("a"), 20);
const id = clock.setInterval(log("tick"), 30);
clock.setTimeout(() => {
  log("nested start")();
  clock.setTimeout(log("nested end"), 5);
}, 40);
clock.tick(70);
clock.clearTimeout(id);
console.log("pending", clock.pending(), "at", clock.now());

function debounce(fn, ms, timers) {
  let timer;
  return (...args) => {
    timers.clearTimeout(timer);
    timer = timers.setTimeout(fn, ms, ...args);
  };
}
const c2 = createClock();
const saved = [];
const save = debounce((v) => saved.push(\`\${v}@\${c2.now()}\`), 1000, c2);
save("a");
c2.tick(500);
save("b");
c2.tick(999);
console.log(saved);
c2.tick(1);
save("c");
c2.tick(5000);
console.log(saved);
`,
      solution: `function createClock() {
  let time = 0;
  let nextId = 1;
  const timers = new Map();

  const add = (fn, ms, args, repeat) => {
    const id = nextId++;
    timers.set(id, { at: time + Math.max(0, ms ?? 0), fn, args, repeat: repeat ? Math.max(1, ms ?? 0) : null, order: id });
    return id;
  };

  return {
    now: () => time,
    setTimeout: (fn, ms, ...args) => add(fn, ms, args, false),
    setInterval: (fn, ms, ...args) => add(fn, ms, args, true),
    clearTimeout: (id) => timers.delete(id),
    pending: () => timers.size,
    tick(ms) {
      const end = time + ms;
      for (;;) {
        let next = null;
        for (const [id, t] of timers) {
          if (t.at > end) continue;
          if (!next || t.at < next[1].at || (t.at === next[1].at && t.order < next[1].order)) next = [id, t];
        }
        if (!next) break;
        const [id, t] = next;
        time = t.at;
        if (t.repeat) timers.set(id, { ...t, at: t.at + t.repeat, order: nextId++ });
        else timers.delete(id);
        t.fn(...t.args);
      }
      time = end;
    },
  };
}

const clock = createClock();
const log = (label) => () => console.log(\`\${clock.now()}ms \${label}\`);
clock.setTimeout(log("b"), 50);
clock.setTimeout(log("a"), 20);
const id = clock.setInterval(log("tick"), 30);
clock.setTimeout(() => {
  log("nested start")();
  clock.setTimeout(log("nested end"), 5);
}, 40);
clock.tick(70);
clock.clearTimeout(id);
console.log("pending", clock.pending(), "at", clock.now());

function debounce(fn, ms, timers) {
  let timer;
  return (...args) => {
    timers.clearTimeout(timer);
    timer = timers.setTimeout(fn, ms, ...args);
  };
}
const c2 = createClock();
const saved = [];
const save = debounce((v) => saved.push(\`\${v}@\${c2.now()}\`), 1000, c2);
save("a");
c2.tick(500);
save("b");
c2.tick(999);
console.log(saved);
c2.tick(1);
save("c");
c2.tick(5000);
console.log(saved);
`,
      expectedOutput: "20ms a\n30ms tick\n40ms nested start\n45ms nested end\n50ms b\n60ms tick\npending 0 at 70\n[]\n[ 'b@1500', 'c@2500' ]\n",
    }),
    quiz("testing-gym-quiz", L("Quiz: Tests and test tools", "Квіз: Тести та їхні інструменти"), [
      q(
        "mutant",
        L("A mutant survived. What does it mean?", "Мутант вижив. Що це означає?"),
        [
          L("The mutation tool is broken", "Інструмент мутацій зламаний"),
          L("No test noticed the change", "Тести не помітили зміни"),
          L("The code has a bug", "У коді баг"),
          L("The tests are too slow", "Тести надто повільні"),
        ],
        "b",
        L("No test noticed the change, so that place isn't really checked", "Жоден тест не помітив зміни, отже, це місце насправді не перевірено"),
      ),
      q(
        "coverage",
        L("Coverage is 100%. What does it guarantee?", "Покриття — 100%. Що це гарантує?"),
        [
          L("Only that every line ran during the tests", "Лише те, що кожен рядок виконався під час тестів"),
          L("That there are no bugs", "Що багів немає"),
          L("That every result was checked", "Що кожен результат перевірено"),
          L("That mutation testing isn't needed", "Що мутаційне тестування не потрібне"),
        ],
        "a",
      ),
      q(
        "border",
        L("The rule is \"free delivery from 500\". Which values must a test check?", "Правило — «безкоштовна доставка від 500». Які значення має перевірити тест?"),
        [
          L("Only 1000", "Лише 1000"),
          L("499 and 500", "499 і 500"),
          L("Only 0", "Лише 0"),
          L("Any random number", "Будь-яке випадкове число"),
        ],
        "b",
      ),
      q(
        "spy-stub",
        L("How does a spy differ from a stub?", "Чим spy відрізняється від stub?"),
        [
          L("A stub is slower", "Stub повільніший"),
          L("A spy can't return values", "Spy не може повертати значення"),
          L("They are the same", "Нічим"),
          L("A spy records its calls", "Spy записує свої виклики"),
        ],
        "d",
        L("A spy remembers how it was called; a stub only returns prepared answers", "Spy запам'ятовує, як його викликали; stub лише повертає заготовлені відповіді"),
      ),
      q(
        "fake-timers",
        L("Why use fake timers in a test of `debounce(fn, 3000)`?", "Навіщо підробні таймери в тесті `debounce(fn, 3000)`?"),
        [
          L("So the test runs instantly", "Щоб тест ішов миттєво"),
          L("To catch exceptions", "Щоб ловити винятки"),
          L("To make `debounce` faster", "Щоб `debounce` працював швидше"),
          L("Real timers don't work in tests", "Справжні таймери не працюють у тестах"),
        ],
        "a",
        L("So the test runs instantly and doesn't depend on the real clock", "Щоб тест ішов миттєво й не залежав від справжнього годинника"),
      ),
      q(
        "flaky",
        L("A test sometimes passes and sometimes fails without code changes. What is the usual reason?", "Тест то проходить, то падає без змін у коді. Яка звична причина?"),
        [
          L("Dependence on time or order", "Залежність від часу"),
          L("`const` instead of `let`", "`const` замість `let`"),
          L("Too many `expect` calls", "Забагато `expect`"),
          L("The test name is too long", "Задовга назва тесту"),
        ],
        "a",
        L("A dependence on time, order of tests, randomness or the network", "Залежність від часу, порядку тестів, випадковості чи мережі"),
      ),
    ]),
  ],
};
