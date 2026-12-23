import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const jsAlgorithmsModule: ModuleDef = {
  slug: "js-algorithms",
  title: L("Algorithms and data structures", "Алгоритми та структури даних"),
  slides: [
    lecture("big-o-techniques", L("Big O and the main techniques", "Big O та основні прийоми")),
    lecture("data-structures", L("Data structures", "Структури даних")),
    jsPractice({
      slug: "brackets",
      title: L("Practice: Balanced brackets", "Практика: Збалансовані дужки"),
      starter: `function isBalanced(text) {
  return true;
}

for (const s of ["", "(a + [b])", "([)]", "((", "}", "{[()()]}", "fn(x) { return [x]; }"]) {
  console.log(JSON.stringify(s), isBalanced(s));
}
`,
      solution: `function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}

for (const s of ["", "(a + [b])", "([)]", "((", "}", "{[()()]}", "fn(x) { return [x]; }"]) {
  console.log(JSON.stringify(s), isBalanced(s));
}
`,
      expectedOutput: "\"\" true\n\"(a + [b])\" true\n\"([)]\" false\n\"((\" false\n\"}\" false\n\"{[()()]}\" true\n\"fn(x) { return [x]; }\" true\n",
    }),
    jsPractice({
      slug: "hash-window",
      title: L("Practice: Anagrams and a unique substring", "Практика: Анаграми та унікальний підрядок"),
      starter: `function groupAnagrams(words) {
  return [];
}

function longestUnique(text) {
  return "";
}

console.log(groupAnagrams(["listen", "cat", "silent", "act", "dog"]));
console.log(longestUnique("abcabcbb"));
console.log(longestUnique("pwwkew"));
console.log(longestUnique("abba"), JSON.stringify(longestUnique("")));
`,
      solution: `function groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const key = [...word].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}

function longestUnique(text) {
  const lastSeen = new Map();
  let start = 0;
  let best = "";
  for (let i = 0; i < text.length; i++) {
    const prev = lastSeen.get(text[i]);
    if (prev !== undefined && prev >= start) start = prev + 1;
    lastSeen.set(text[i], i);
    if (i - start + 1 > best.length) best = text.slice(start, i + 1);
  }
  return best;
}

console.log(groupAnagrams(["listen", "cat", "silent", "act", "dog"]));
console.log(longestUnique("abcabcbb"));
console.log(longestUnique("pwwkew"));
console.log(longestUnique("abba"), JSON.stringify(longestUnique("")));
`,
      expectedOutput: "[ [ 'listen', 'silent' ], [ 'cat', 'act' ], [ 'dog' ] ]\nabc\nwke\nab \"\"\n",
    }),
    jsPractice({
      slug: "search-sort",
      title: L("Practice: Binary search and merge sort", "Практика: Бінарний пошук і сортування злиттям"),
      starter: `function binarySearch(sorted, target) {
  return -1;
}

function mergeSort(items, compare = (a, b) => a - b) {
  return items;
}

const list = [1, 3, 5, 7, 9, 11];
console.log(binarySearch(list, 7), binarySearch(list, 1), binarySearch(list, 4), binarySearch([], 1));
const nums = [5, 2, 9, 1, 5, 6];
console.log(mergeSort(nums), nums[0]);
const people = [{ n: "A", age: 30 }, { n: "B", age: 20 }, { n: "C", age: 30 }, { n: "D", age: 20 }];
console.log(mergeSort(people, (a, b) => a.age - b.age).map((p) => p.n).join(""));
`,
      solution: `function binarySearch(sorted, target) {
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

function mergeSort(items, compare = (a, b) => a - b) {
  if (items.length < 2) return [...items];
  const mid = items.length >> 1;
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    out.push(compare(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
  }
  return [...out, ...left.slice(i), ...right.slice(j)];
}

const list = [1, 3, 5, 7, 9, 11];
console.log(binarySearch(list, 7), binarySearch(list, 1), binarySearch(list, 4), binarySearch([], 1));
const nums = [5, 2, 9, 1, 5, 6];
console.log(mergeSort(nums), nums[0]);
const people = [{ n: "A", age: 30 }, { n: "B", age: 20 }, { n: "C", age: 30 }, { n: "D", age: 20 }];
console.log(mergeSort(people, (a, b) => a.age - b.age).map((p) => p.n).join(""));
`,
      expectedOutput: "3 0 -1 -1\n[ 1, 2, 5, 5, 6, 9 ] 5\nBDAC\n",
    }),
    jsPractice({
      slug: "graph-paths",
      title: L("Practice: The shortest route", "Практика: Найкоротший шлях"),
      starter: `function route(flights, from, to) {
  return null;
}

const flights = [
  ["Lviv", "Warsaw"],
  ["Warsaw", "Berlin"],
  ["Lviv", "Vienna"],
  ["Vienna", "Rome"],
  ["Berlin", "Paris"],
  ["Rome", "Paris"],
  ["Paris", "Lisbon"],
  ["Oslo", "Bergen"],
];
console.log(route(flights, "Lviv", "Rome"));
console.log(route(flights, "Lisbon", "Lviv"));
console.log(route(flights, "Lviv", "Oslo"));
console.log(route(flights, "Lviv", "Lviv"));
`,
      solution: `function route(flights, from, to) {
  const neighbours = new Map();
  for (const [a, b] of flights) {
    if (!neighbours.has(a)) neighbours.set(a, []);
    if (!neighbours.has(b)) neighbours.set(b, []);
    neighbours.get(a).push(b);
    neighbours.get(b).push(a);
  }
  const cameFrom = new Map([[from, null]]);
  const queue = [from];
  for (const city of queue) {
    if (city === to) {
      const path = [];
      for (let c = to; c !== null; c = cameFrom.get(c)) path.unshift(c);
      return path;
    }
    for (const next of neighbours.get(city) ?? []) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, city);
      queue.push(next);
    }
  }
  return null;
}

const flights = [
  ["Lviv", "Warsaw"],
  ["Warsaw", "Berlin"],
  ["Lviv", "Vienna"],
  ["Vienna", "Rome"],
  ["Berlin", "Paris"],
  ["Rome", "Paris"],
  ["Paris", "Lisbon"],
  ["Oslo", "Bergen"],
];
console.log(route(flights, "Lviv", "Rome"));
console.log(route(flights, "Lisbon", "Lviv"));
console.log(route(flights, "Lviv", "Oslo"));
console.log(route(flights, "Lviv", "Lviv"));
`,
      expectedOutput: "[ 'Lviv', 'Vienna', 'Rome' ]\n[ 'Lisbon', 'Paris', 'Berlin', 'Warsaw', 'Lviv' ]\nnull\n[ 'Lviv' ]\n",
    }),
    jsPractice({
      slug: "coins-subsets",
      title: L("Practice: Change and subsets", "Практика: Решта та підмножини"),
      starter: `function minCoins(coins, sum) {
  return -1;
}

function subsets(items) {
  return [];
}

console.log(minCoins([1, 2, 5], 11), minCoins([1, 3, 4], 6), minCoins([2], 3), minCoins([7], 0));
console.log(minCoins([1, 5, 10, 25, 50], 999));
console.log(subsets([1, 2]));
console.log(subsets(["a", "b", "c"]).map((s) => s.join("")).join(","));
`,
      solution: `function minCoins(coins, sum) {
  const best = new Array(sum + 1).fill(Infinity);
  best[0] = 0;
  for (let s = 1; s <= sum; s++) {
    for (const coin of coins) {
      if (coin <= s) best[s] = Math.min(best[s], best[s - coin] + 1);
    }
  }
  return best[sum] === Infinity ? -1 : best[sum];
}

function subsets(items) {
  if (items.length === 0) return [[]];
  const [first, ...rest] = items;
  const without = subsets(rest);
  return [...without, ...without.map((s) => [first, ...s])];
}

console.log(minCoins([1, 2, 5], 11), minCoins([1, 3, 4], 6), minCoins([2], 3), minCoins([7], 0));
console.log(minCoins([1, 5, 10, 25, 50], 999));
console.log(subsets([1, 2]));
console.log(subsets(["a", "b", "c"]).map((s) => s.join("")).join(","));
`,
      expectedOutput: "3 2 -1 0\n26\n[ [], [ 2 ], [ 1 ], [ 1, 2 ] ]\n,c,b,bc,a,ac,ab,abc\n",
    }),
    jsPractice({
      slug: "min-heap",
      title: L("Practice: A priority queue", "Практика: Черга з пріоритетом"),
      starter: `class PriorityQueue {
  #heap = [];

  get size() {
    return this.#heap.length;
  }

  push(value, priority) {
    this.#heap.push({ value, priority });
  }

  pop() {
    return this.#heap.pop()?.value;
  }
}

const q = new PriorityQueue();
for (const [name, p] of [["sleep", 9], ["fire", 1], ["lunch", 5], ["call", 3], ["email", 7]]) q.push(name, p);
console.log(q.size);
const order = [];
while (q.size) order.push(q.pop());
console.log(order.join(" > "));
console.log(q.pop());

const many = new PriorityQueue();
for (let i = 0; i < 2000; i++) many.push((i * 7919) % 2000, (i * 7919) % 2000);
let sorted = true;
for (let i = 0; i < 2000; i++) if (many.pop() !== i) sorted = false;
console.log(sorted);
`,
      solution: `class PriorityQueue {
  #heap = [];

  get size() {
    return this.#heap.length;
  }

  #swap(i, j) {
    [this.#heap[i], this.#heap[j]] = [this.#heap[j], this.#heap[i]];
  }

  #less(i, j) {
    return this.#heap[i].priority < this.#heap[j].priority;
  }

  push(value, priority) {
    this.#heap.push({ value, priority });
    let i = this.#heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.#less(i, parent)) break;
      this.#swap(i, parent);
      i = parent;
    }
  }

  pop() {
    if (this.#heap.length === 0) return undefined;
    const top = this.#heap[0];
    const last = this.#heap.pop();
    if (this.#heap.length > 0) {
      this.#heap[0] = last;
      let i = 0;
      for (;;) {
        let smallest = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (child < this.#heap.length && this.#less(child, smallest)) smallest = child;
        }
        if (smallest === i) break;
        this.#swap(i, smallest);
        i = smallest;
      }
    }
    return top.value;
  }
}

const q = new PriorityQueue();
for (const [name, p] of [["sleep", 9], ["fire", 1], ["lunch", 5], ["call", 3], ["email", 7]]) q.push(name, p);
console.log(q.size);
const order = [];
while (q.size) order.push(q.pop());
console.log(order.join(" > "));
console.log(q.pop());

const many = new PriorityQueue();
for (let i = 0; i < 2000; i++) many.push((i * 7919) % 2000, (i * 7919) % 2000);
let sorted = true;
for (let i = 0; i < 2000; i++) if (many.pop() !== i) sorted = false;
console.log(sorted);
`,
      expectedOutput: "5\nfire > call > lunch > email > sleep\nundefined\ntrue\n",
    }),
    quiz("algorithms-quiz", L("Quiz: Algorithms and data structures", "Квіз: Алгоритми та структури даних"), [
      q(
        "nested-loop",
        L("What is the complexity of this code?\n\n```js\nfor (let i = 0; i < n; i++)\n  for (let j = i; j < n; j++) check(i, j);\n```", "Яка складність цього коду?\n\n```js\nfor (let i = 0; i < n; i++)\n  for (let j = i; j < n; j++) check(i, j);\n```"),
        [
          L("O(n log n)", "O(n log n)"),
          L("O(n²)", "O(n²)"),
          L("O(log n)", "O(log n)"),
          L("O(n)", "O(n)"),
        ],
        "b",
      ),
      q(
        "bfs",
        L("Which algorithm finds the path with the fewest steps in an unweighted graph?", "Який алгоритм знаходить шлях із найменшою кількістю кроків у незваженому графі?"),
        [
          L("Depth-first search", "Пошук углиб"),
          L("Quick sort", "Швидке сортування"),
          L("Binary search", "Бінарний пошук"),
          L("Breadth-first search", "Пошук ушир"),
        ],
        "d",
      ),
      q(
        "stack-use",
        L("Which structure checks that brackets are balanced?", "Яка структура перевіряє збалансованість дужок?"),
        [
          L("A stack", "Стек"),
          L("A queue", "Черга"),
          L("A heap", "Купа"),
          L("A `Set`", "`Set`"),
        ],
        "a",
      ),
      q(
        "binary-cond",
        L("What does binary search require?", "Чого потребує бінарний пошук?"),
        [
          L("Sorted data", "Відсортованих даних"),
          L("Numbers only", "Лише чисел"),
          L("An even number of elements", "Парної кількості елементів"),
          L("Unique elements", "Унікальних елементів"),
        ],
        "a",
      ),
      q(
        "quick-worst",
        L("What is the worst case of quick sort?", "Який найгірший випадок швидкого сортування?"),
        [
          L("O(2ⁿ)", "O(2ⁿ)"),
          L("O(n log n)", "O(n log n)"),
          L("O(n)", "O(n)"),
          L("O(n²)", "O(n²)"),
        ],
        "d",
      ),
      q(
        "shift-queue",
        L("Why is `array.shift()` bad for a very large queue?", "Чим поганий `array.shift()` для дуже великої черги?"),
        [
          L("It may shift all the rest: O(n)", "Зсуває решту елементів: O(n)"),
          L("It doesn't return the element", "Він не повертає елемент"),
          L("It removes the last element", "Він видаляє останній елемент"),
          L("It creates a copy of the array", "Він створює копію масиву"),
        ],
        "a",
        L("All the remaining elements may have to move: O(n)", "Решту елементів, можливо, доведеться зсунути: O(n)"),
      ),
      q(
        "dp",
        L("Which sign suggests dynamic programming?", "Яка ознака підказує динамічне програмування?"),
        [
          L("There are no repeats", "Немає повторів"),
          L("Subproblems repeat", "Підзадачі повторюються"),
          L("The data is sorted", "Дані відсортовано"),
          L("The input is a string", "Вхідні дані — рядок"),
        ],
        "b",
        L("The same subproblems are solved again and again", "Ті самі підзадачі розв'язуються знову й знову"),
      ),
    ]),
  ],
};
