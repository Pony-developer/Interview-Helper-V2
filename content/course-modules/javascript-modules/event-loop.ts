import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const eventLoopModule: ModuleDef = {
  slug: "event-loop",
  title: L("Timers and the event loop", "Таймери та event loop"),
  slides: [
    lecture("event-loop-basics", L("One thread, many tasks", "Один потік, багато завдань")),
    lecture("timers", L("Timers and splitting heavy work", "Таймери та поділ важкої роботи")),
    jsPractice({
      slug: "event-order",
      title: L("Practice: Arrange the order", "Практика: Розставте порядок"),
      starter: `console.log("E: task");
console.log("C: microtask");
console.log("A: sync");
console.log("F: microtask inside the task E");
console.log("G: last task");
console.log("D: microtask");
console.log("B: sync");
`,
      solution: `setTimeout(() => {
  console.log("E: task");
}, 0);
queueMicrotask(() => console.log("C: microtask"));
console.log("A: sync");
setTimeout(() => queueMicrotask(() => console.log("F: microtask inside the task E")), 0);
setTimeout(() => console.log("G: last task"), 5);
queueMicrotask(() => console.log("D: microtask"));
console.log("B: sync");
`,
      expectedOutput: "A: sync\nB: sync\nC: microtask\nD: microtask\nE: task\nF: microtask inside the task E\nG: last task\n",
    }),
    jsPractice({
      slug: "countdown",
      title: L("Practice: A stoppable countdown", "Практика: Зворотний відлік із зупинкою"),
      starter: `function countdown(from, { onTick, onDone, interval = 10 }) {
  onTick(from);
  return () => {};
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

countdown(3, { onTick: (n) => console.log("tick", n), onDone: () => console.log("liftoff") });
console.log("started");
await wait(80);

const stop = countdown(5, {
  interval: 30,
  onTick: (n) => console.log("second", n),
  onDone: () => console.log("must not print"),
});
await wait(45);
stop();
await wait(150);
console.log("end");
`,
      solution: `function countdown(from, { onTick, onDone, interval = 10 }) {
  let timer;
  function step(n) {
    if (n === 0) return onDone();
    onTick(n);
    timer = setTimeout(step, interval, n - 1);
  }
  step(from);
  return () => clearTimeout(timer);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

countdown(3, { onTick: (n) => console.log("tick", n), onDone: () => console.log("liftoff") });
console.log("started");
await wait(80);

const stop = countdown(5, {
  interval: 30,
  onTick: (n) => console.log("second", n),
  onDone: () => console.log("must not print"),
});
await wait(45);
stop();
await wait(150);
console.log("end");
`,
      expectedOutput: "tick 3\nstarted\ntick 2\ntick 1\nliftoff\nsecond 5\nsecond 4\nend\n",
    }),
    quiz("event-loop-quiz", L("Quiz: The event loop", "Квіз: Event loop"), [
      q(
        "basic-order",
        L("In which order are the letters printed?\n\n```js\nconsole.log(\"A\");\nsetTimeout(() => console.log(\"B\"), 0);\nPromise.resolve().then(() => console.log(\"C\"));\nconsole.log(\"D\");\n```", "У якому порядку надрукуються літери?\n\n```js\nconsole.log(\"A\");\nsetTimeout(() => console.log(\"B\"), 0);\nPromise.resolve().then(() => console.log(\"C\"));\nconsole.log(\"D\");\n```"),
        [
          L("`A D B C`", "`A D B C`"),
          L("`A C D B`", "`A C D B`"),
          L("`A D C B`", "`A D C B`"),
          L("`A B C D`", "`A B C D`"),
        ],
        "c",
      ),
      q(
        "nested",
        L("In which order are the numbers printed?\n\n```js\nsetTimeout(() => console.log(1), 0);\nqueueMicrotask(() => {\n  console.log(2);\n  queueMicrotask(() => console.log(3));\n});\nconsole.log(4);\n```", "У якому порядку надрукуються числа?\n\n```js\nsetTimeout(() => console.log(1), 0);\nqueueMicrotask(() => {\n  console.log(2);\n  queueMicrotask(() => console.log(3));\n});\nconsole.log(4);\n```"),
        [
          L("`2 3 4 1`", "`2 3 4 1`"),
          L("`1 4 2 3`", "`1 4 2 3`"),
          L("`4 2 3 1`", "`4 2 3 1`"),
          L("`4 2 1 3`", "`4 2 1 3`"),
        ],
        "c",
      ),
      q(
        "zero",
        L("What does `setTimeout(fn, 0)` guarantee?", "Що гарантує `setTimeout(fn, 0)`?"),
        [
          L("`fn` runs on another thread", "`fn` виконається в іншому потоці"),
          L("`fn` runs immediately", "`fn` виконається негайно"),
          L("`fn` runs exactly 0 ms later", "`fn` виконається рівно через 0 мс"),
          L("`fn` runs after current code", "`fn` виконається після коду"),
        ],
        "d",
        L("`fn` runs after the current code and all microtasks", "`fn` виконається після поточного коду й усіх мікрозавдань"),
      ),
      q(
        "block",
        L("A `while` loop runs for 3 seconds. What happens to a click on the page during that time?", "Цикл `while` працює 3 секунди. Що станеться з кліком на сторінці за цей час?"),
        [
          L("The handler interrupts the loop", "Обробник перерве цикл"),
          L("The click is lost", "Клік загубиться"),
          L("Its handler runs after the loop", "Обробник спрацює після циклу"),
          L("The handler runs in parallel", "Обробник виконається паралельно"),
        ],
        "c",
        L("Its handler runs only after the loop has finished", "Обробник виконається лише після завершення циклу"),
      ),
      q(
        "starve",
        L("Why can an endless chain of microtasks freeze the page?", "Чому нескінченний ланцюг мікрозавдань заморожує сторінку?"),
        [
          L("They all run before a redraw", "Усі вони йдуть до перемальовування"),
          L("Microtasks use all the memory", "Мікрозавдання займають усю пам'ять"),
          L("Microtasks run on the GPU", "Мікрозавдання виконуються на GPU"),
          L("It can't: the browser pauses them", "Не може: браузер їх призупиняє"),
        ],
        "a",
        L("All microtasks must finish before the next task and redraw", "Усі мікрозавдання мають завершитися до наступного завдання й перемальовування"),
      ),
      q(
        "recursive-timeout",
        L("What is the advantage of a recursive `setTimeout` over `setInterval`?", "Яка перевага рекурсивного `setTimeout` над `setInterval`?"),
        [
          L("It is more precise", "Він точніший"),
          L("It runs in background tabs at full speed", "Він працює у фонових вкладках на повній швидкості"),
          L("It doesn't need to be stopped", "Його не треба зупиняти"),
          L("It guarantees a pause between runs", "Він гарантує паузу між запусками"),
        ],
        "d",
        L("It guarantees a pause between the end of one run and the start of the next", "Він гарантує паузу між кінцем одного запуску й початком наступного"),
      ),
    ]),
  ],
};
