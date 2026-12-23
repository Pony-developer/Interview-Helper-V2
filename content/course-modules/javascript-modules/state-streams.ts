import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const stateStreamsModule: ModuleDef = {
  slug: "state-streams",
  title: L("State machines and streams of events", "Скінченні автомати та потоки подій"),
  slides: [
    lecture("state-machines", L("Finite state machines", "Скінченні автомати")),
    lecture("observables", L("Observables: streams of events", "Observable: потоки подій")),
    jsPractice({
      slug: "state-machine",
      title: L("Practice: A state machine", "Практика: Скінченний автомат"),
      starter: `function createMachine({ initial, context = {}, states }) {
  return {
    state: initial,
    context,
    can: (type) => false,
    send: (event) => false,
    onChange(fn) {},
  };
}

const turnstile = createMachine({
  initial: "locked",
  context: { coins: 0, passed: 0 },
  states: {
    locked: {
      COIN: { to: "open", guard: (c, e) => e.value >= 10, action: (c, e) => ({ coins: c.coins + e.value }) },
      BREAK: "broken",
    },
    open: {
      PUSH: { to: "locked", action: (c) => ({ passed: c.passed + 1 }) },
      COIN: { to: "open", action: (c, e) => ({ coins: c.coins + e.value }) },
    },
    broken: {},
  },
});
turnstile.onChange((to, from) => console.log(\`  \${from} -> \${to}\`));

console.log(turnstile.send("PUSH"), turnstile.state);
console.log(turnstile.send({ type: "COIN", value: 5 }), turnstile.state);
console.log(turnstile.send({ type: "COIN", value: 20 }), turnstile.state);
console.log(turnstile.can("PUSH"), turnstile.can("BREAK"));
turnstile.send({ type: "COIN", value: 1 });
turnstile.send("PUSH");
console.log(turnstile.context);
turnstile.send("BREAK");
console.log(turnstile.send({ type: "COIN", value: 100 }), turnstile.state);
`,
      solution: `function createMachine({ initial, context = {}, states }) {
  const listeners = new Set();

  function find(machine, event) {
    const move = states[machine.state][event.type];
    if (!move) return null;
    const full = typeof move === "string" ? { to: move } : move;
    return !full.guard || full.guard(machine.context, event) ? full : null;
  }

  const normalize = (event) => (typeof event === "string" ? { type: event } : event);

  return {
    state: initial,
    context,
    can(event) {
      return find(this, normalize(event)) !== null;
    },
    send(event) {
      const e = normalize(event);
      const move = find(this, e);
      if (!move) return false;
      const from = this.state;
      if (move.action) this.context = { ...this.context, ...move.action(this.context, e) };
      this.state = move.to;
      for (const fn of listeners) fn(this.state, from);
      return true;
    },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

const turnstile = createMachine({
  initial: "locked",
  context: { coins: 0, passed: 0 },
  states: {
    locked: {
      COIN: { to: "open", guard: (c, e) => e.value >= 10, action: (c, e) => ({ coins: c.coins + e.value }) },
      BREAK: "broken",
    },
    open: {
      PUSH: { to: "locked", action: (c) => ({ passed: c.passed + 1 }) },
      COIN: { to: "open", action: (c, e) => ({ coins: c.coins + e.value }) },
    },
    broken: {},
  },
});
turnstile.onChange((to, from) => console.log(\`  \${from} -> \${to}\`));

console.log(turnstile.send("PUSH"), turnstile.state);
console.log(turnstile.send({ type: "COIN", value: 5 }), turnstile.state);
console.log(turnstile.send({ type: "COIN", value: 20 }), turnstile.state);
console.log(turnstile.can("PUSH"), turnstile.can("BREAK"));
turnstile.send({ type: "COIN", value: 1 });
turnstile.send("PUSH");
console.log(turnstile.context);
turnstile.send("BREAK");
console.log(turnstile.send({ type: "COIN", value: 100 }), turnstile.state);
`,
      expectedOutput: "false locked\nfalse locked\n  locked -> open\ntrue open\ntrue false\n  open -> open\n  open -> locked\n{ coins: 21, passed: 1 }\n  locked -> broken\nfalse broken\n",
    }),
    jsPractice({
      slug: "own-observable",
      title: L("Practice: Your own Observable", "Практика: Власний Observable"),
      starter: `class Observable {
  constructor(start) {
    this.start = start;
  }
  subscribe(observer) {
    return () => {};
  }
  map(fn) {
    return this;
  }
  filter(fn) {
    return this;
  }
  take(n) {
    return this;
  }
  scan(fn, initial) {
    return this;
  }
  static of(...values) {
    return new Observable(() => {});
  }
}

Observable.of(1, 2, 3, 4)
  .filter((x) => x % 2 === 0)
  .map((x) => x * 10)
  .subscribe({ next: (x) => console.log("value", x), complete: () => console.log("complete") });

const clock = new Observable((observer) => {
  let n = 0;
  const id = setInterval(() => observer.next(++n), 5);
  return () => {
    clearInterval(id);
    console.log("clock stopped");
  };
});
await new Promise((resolve) => {
  clock
    .scan((sum, n) => sum + n, 0)
    .take(3)
    .subscribe({ next: (x) => console.log("sum", x), complete: resolve });
});

let late = 0;
const stop = clock.subscribe(() => late++);
await new Promise((r) => setTimeout(r, 30));
stop();
stop();
const frozen = late;
await new Promise((r) => setTimeout(r, 30));
console.log(frozen > 0, late === frozen);
`,
      solution: `class Observable {
  constructor(start) {
    this.start = start;
  }

  subscribe(observer) {
    const { next, complete } = typeof observer === "function" ? { next: observer } : observer;
    let closed = false;
    let stop;
    const close = () => {
      if (closed) return;
      closed = true;
      stop?.();
    };
    stop = this.start({
      next: (value) => {
        if (!closed) next?.(value);
      },
      complete: () => {
        if (closed) return;
        close();
        complete?.();
      },
    });
    // It may have finished synchronously, before \`stop\` was known.
    if (closed) stop?.();
    return close;
  }

  #pipe(makeNext) {
    return new Observable((out) => {
      const next = makeNext(out);
      return this.subscribe({ next, complete: () => out.complete() });
    });
  }

  map(fn) {
    return this.#pipe((out) => (value) => out.next(fn(value)));
  }

  filter(fn) {
    return this.#pipe((out) => (value) => {
      if (fn(value)) out.next(value);
    });
  }

  take(n) {
    return this.#pipe((out) => {
      let left = n;
      return (value) => {
        left--;
        out.next(value);
        if (left === 0) out.complete();
      };
    });
  }

  scan(fn, initial) {
    return this.#pipe((out) => {
      let acc = initial;
      return (value) => out.next((acc = fn(acc, value)));
    });
  }

  static of(...values) {
    return new Observable((observer) => {
      for (const value of values) observer.next(value);
      observer.complete();
    });
  }
}

Observable.of(1, 2, 3, 4)
  .filter((x) => x % 2 === 0)
  .map((x) => x * 10)
  .subscribe({ next: (x) => console.log("value", x), complete: () => console.log("complete") });

const clock = new Observable((observer) => {
  let n = 0;
  const id = setInterval(() => observer.next(++n), 5);
  return () => {
    clearInterval(id);
    console.log("clock stopped");
  };
});
await new Promise((resolve) => {
  clock
    .scan((sum, n) => sum + n, 0)
    .take(3)
    .subscribe({ next: (x) => console.log("sum", x), complete: resolve });
});

let late = 0;
const stop = clock.subscribe(() => late++);
await new Promise((r) => setTimeout(r, 30));
stop();
stop();
const frozen = late;
await new Promise((r) => setTimeout(r, 30));
console.log(frozen > 0, late === frozen);
`,
      expectedOutput: "value 20\nvalue 40\ncomplete\nsum 1\nsum 3\nsum 6\nclock stopped\nclock stopped\ntrue true\n",
    }),
    quiz("state-quiz", L("Quiz: State machines and streams", "Квіз: Автомати та потоки"), [
      q(
        "booleans",
        L("Why is one `status` field better than `isLoading`, `isError` and `isReady`?", "Чому одне поле `status` краще за `isLoading`, `isError` та `isReady`?"),
        [
          L("It makes impossible combinations impossible", "Воно унеможливлює неможливі комбінації"),
          L("Strings are faster than booleans", "Рядки швидші за булеві"),
          L("React requires it", "Цього вимагає React"),
          L("It takes less memory", "Воно займає менше пам'яті"),
        ],
        "a",
      ),
      q(
        "guard",
        L("What is a guard in a state machine?", "Що таке guard у скінченному автоматі?"),
        [
          L("A condition of a move", "Умова переходу"),
          L("A list of all events", "Список усіх подій"),
          L("Protection from XSS", "Захист від XSS"),
          L("The initial state", "Початковий стан"),
        ],
        "a",
        L("A condition that permits or forbids a move", "Умова, що дозволяє чи забороняє перехід"),
      ),
      q(
        "obs-promise",
        L("How does an observable differ from a promise?", "Чим Observable відрізняється від проміса?"),
        [
          L("It works only in Angular", "Він працює лише в Angular"),
          L("It is always synchronous", "Він завжди синхронний"),
          L("It may give many values", "Може дати багато значень"),
          L("It can't report errors", "Він не може повідомити про помилку"),
        ],
        "c",
        L("It may give many values, is lazy and can be unsubscribed from", "Може дати багато значень, лінивий, і від нього можна відписатися"),
      ),
      q(
        "switchmap",
        L("Which operator fits a search box, where a new request should cancel the old one?", "Який оператор підходить полю пошуку, де новий запит має скасувати старий?"),
        [
          L("`switchMap`", "`switchMap`"),
          L("`exhaustMap`", "`exhaustMap`"),
          L("`concatMap`", "`concatMap`"),
          L("`mergeMap`", "`mergeMap`"),
        ],
        "a",
      ),
      q(
        "exhaust",
        L("Which operator protects the \"Pay\" button from a double click?", "Який оператор захистить кнопку «Оплатити» від подвійного кліку?"),
        [
          L("`map`", "`map`"),
          L("`switchMap`", "`switchMap`"),
          L("`exhaustMap`", "`exhaustMap`"),
          L("`mergeMap`", "`mergeMap`"),
        ],
        "c",
      ),
      q(
        "cold",
        L("What does a \"cold\" observable do?", "Що робить «холодний» Observable?"),
        [
          L("Starts anew for everyone", "Стартує для кожного"),
          L("Never completes", "Ніколи не завершується"),
          L("Works without subscribers", "Працює без підписників"),
          L("Delivers values slowly", "Повільно віддає значення"),
        ],
        "a",
        L("Starts from the beginning for each subscriber", "Починається спочатку для кожного підписника"),
      ),
    ]),
  ],
};
