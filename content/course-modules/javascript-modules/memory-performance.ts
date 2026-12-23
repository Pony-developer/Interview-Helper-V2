import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const memoryPerformanceModule: ModuleDef = {
  slug: "memory-performance",
  title: L("Memory and performance", "Пам'ять і продуктивність"),
  slides: [
    lecture("garbage-collection", L("Garbage collection and memory leaks", "Збирання сміття та витоки пам'яті")),
    lecture("performance", L("Writing fast code", "Швидкий код")),
    jsPractice({
      slug: "lru-cache",
      title: L("Practice: LRU cache", "Практика: LRU-кеш"),
      starter: `class LRUCache {
  #limit;
  #map = new Map();

  constructor(limit) {
    this.#limit = limit;
  }

  get(key) {
    return this.#map.get(key);
  }

  set(key, value) {
    this.#map.set(key, value);
    return this;
  }

  keys() {
    return [...this.#map.keys()];
  }
}

const cache = new LRUCache(2);
cache.set("a", 1).set("b", 2);
console.log(cache.get("a"));
cache.set("c", 3);
console.log(cache.get("b"), cache.keys());
cache.set("a", 10).set("d", 4);
console.log(cache.keys(), cache.get("a"));
cache.set("u", undefined);
cache.get("u");
console.log(cache.keys());
`,
      solution: `class LRUCache {
  #limit;
  #map = new Map();

  constructor(limit) {
    this.#limit = limit;
  }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);
    return value;
  }

  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#limit) {
      const oldest = this.#map.keys().next().value;
      this.#map.delete(oldest);
    }
    return this;
  }

  keys() {
    return [...this.#map.keys()];
  }
}

const cache = new LRUCache(2);
cache.set("a", 1).set("b", 2);
console.log(cache.get("a"));
cache.set("c", 3);
console.log(cache.get("b"), cache.keys());
cache.set("a", 10).set("d", 4);
console.log(cache.keys(), cache.get("a"));
cache.set("u", undefined);
cache.get("u");
console.log(cache.keys());
`,
      expectedOutput: "1\nundefined [ 'a', 'c' ]\n[ 'a', 'd' ] 10\n[ 'a', 'u' ]\n",
    }),
    jsPractice({
      slug: "speed-up",
      title: L("Practice: Make it fast", "Практика: Прискорте код"),
      starter: `function report(users, orders) {
  return users.map((u) => ({
    name: u.name,
    total: orders.filter((o) => o.userId === u.id).reduce((s, o) => s + o.sum, 0),
  }));
}

let reads = 0;
const makeOrder = (userId, sum) => ({
  get userId() {
    reads++;
    return userId;
  },
  sum,
});
const users = Array.from({ length: 300 }, (_, i) => ({ id: i, name: "u" + i }));
const orders = Array.from({ length: 900 }, (_, i) => makeOrder(i % 250, 10 + (i % 3)));

const result = report(users, orders);
console.log(result[0], result[1], result[299]);
console.log(result.reduce((s, r) => s + r.total, 0));
console.log(reads <= 2000 ? "fast" : "too slow");
`,
      solution: `function report(users, orders) {
  const totals = new Map();
  for (const { userId, sum } of orders) {
    totals.set(userId, (totals.get(userId) ?? 0) + sum);
  }
  return users.map((u) => ({ name: u.name, total: totals.get(u.id) ?? 0 }));
}

let reads = 0;
const makeOrder = (userId, sum) => ({
  get userId() {
    reads++;
    return userId;
  },
  sum,
});
const users = Array.from({ length: 300 }, (_, i) => ({ id: i, name: "u" + i }));
const orders = Array.from({ length: 900 }, (_, i) => makeOrder(i % 250, 10 + (i % 3)));

const result = report(users, orders);
console.log(result[0], result[1], result[299]);
console.log(result.reduce((s, r) => s + r.total, 0));
console.log(reads <= 2000 ? "fast" : "too slow");
`,
      expectedOutput: "{ name: 'u0', total: 43 } { name: 'u1', total: 44 } { name: 'u299', total: 0 }\n9900\nfast\n",
    }),
    quiz("performance-quiz", L("Quiz: Memory and performance", "Квіз: Пам'ять і продуктивність"), [
      q(
        "reach",
        L("When can the garbage collector remove an object?", "Коли збирач сміття може видалити об'єкт?"),
        [
          L("When it has no references at all from any object", "Коли на нього не посилається взагалі жоден об'єкт"),
          L("When you call `delete` on the variable", "Коли викликати `delete` для змінної"),
          L("When the function that created it ends", "Коли завершиться функція, що його створила"),
          L("When it can't be reached from the roots", "Коли до нього не можна дістатися від коренів"),
        ],
        "d",
      ),
      q(
        "cycle",
        L("Two objects refer to each other, but nothing else refers to them. What happens?", "Два об'єкти посилаються один на одного, але більше на них ніщо не посилається. Що станеться?"),
        [
          L("Both will be collected", "Обидва буде зібрано"),
          L("Only one is collected", "Буде зібрано лише один"),
          L("The engine throws an error", "Рушій кине помилку"),
          L("They leak forever", "Вони витікатимуть вічно"),
        ],
        "a",
      ),
      q(
        "leak-kinds",
        L("What are typical causes of memory leaks?", "Які типові причини витоків пам'яті?"),
        [
          L("Timers that aren't cleared", "Таймери, які не зупиняють"),
          L("A cache with no size limit", "Кеш без обмеження розміру"),
          L("Local variables of finished functions", "Локальні змінні завершених функцій"),
          L("Listeners that aren't removed", "Обробники, які не знімають"),
        ],
        ["a","b","d"],
      ),
      q(
        "includes-loop",
        L("How do you speed up `a.filter((x) => b.includes(x))` for large arrays?", "Як прискорити `a.filter((x) => b.includes(x))` для великих масивів?"),
        [
          L("Turn `b` into a `Set` and use `has`", "Перетворити `b` на `Set` і вжити `has`"),
          L("Sort `a` first", "Спершу відсортувати `a`"),
          L("Use `indexOf` instead of `includes`", "Узяти `indexOf` замість `includes`"),
          L("Replace `filter` with `forEach`", "Замінити `filter` на `forEach`"),
        ],
        "a",
      ),
      q(
        "thrash",
        L("What is layout thrashing?", "Що таке layout thrashing?"),
        [
          L("Mixing DOM reads and writes", "Чергування читання й запису DOM"),
          L("Using too many `div` elements", "Надто багато елементів `div`"),
          L("Loading too many CSS files", "Завантаження надто багатьох CSS-файлів"),
          L("Animating with `transform`", "Анімація через `transform`"),
        ],
        "a",
        L("Alternating DOM size reads and style writes, forcing repeated recalculation", "Чергування читання розмірів DOM і запису стилів, що змушує до повторних перерахунків"),
      ),
      q(
        "spread-reduce",
        L("What is the complexity of `arr.reduce((acc, x) => [...acc, x], [])`?", "Яка складність `arr.reduce((acc, x) => [...acc, x], [])`?"),
        [
          L("O(n²)", "O(n²)"),
          L("O(1)", "O(1)"),
          L("O(n)", "O(n)"),
          L("O(log n)", "O(log n)"),
        ],
        "a",
        L("O(n²): every step copies the accumulator", "O(n²): кожен крок копіює акумулятор"),
      ),
    ]),
  ],
};
