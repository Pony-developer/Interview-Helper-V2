import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const CLOCK_DATA = `
const events = [
  { id: "e1", proc: "A", type: "local" },
  { id: "e2", proc: "A", type: "send", msg: "m1" },
  { id: "e3", proc: "B", type: "local" },
  { id: "e4", proc: "B", type: "recv", msg: "m1" },
  { id: "e5", proc: "B", type: "send", msg: "m2" },
  { id: "e6", proc: "C", type: "local" },
  { id: "e7", proc: "C", type: "recv", msg: "m2" },
  { id: "e8", proc: "A", type: "local" },
];

const clocks = simulate(["A", "B", "C"], events);
for (const e of events) console.log(e.id + " " + e.proc + " " + e.type + (e.msg ? " " + e.msg : "") + " [" + clocks[e.id].join(",") + "]");
for (const [a, b] of [["e1", "e7"], ["e7", "e2"], ["e3", "e2"], ["e8", "e7"], ["e6", "e4"], ["e4", "e4"]]) {
  console.log(a + " vs " + b + ": " + compare(clocks[a], clocks[b]));
}
`;

const QUORUM_DATA = `
const store = createStore(3);
store.write("cart:7", "milk", [0, 1, 2]);
store.write("cart:7", "milk,eggs", [0, 1]);
console.log("read r1,r2: " + store.read("cart:7", [1, 2]));
console.log(store.dump("cart:7"));
store.write("cart:7", "bread", [2]);
console.log("read r0,r1: " + store.read("cart:7", [0, 1]));
console.log("read r0,r2: " + store.read("cart:7", [0, 2]));
console.log(store.dump("cart:7"));
console.log("read r1: " + store.read("cart:9", [1]));
`;

export const distributedModule: ModuleDef = {
  slug: "sd-distributed",
  title: L("Distributed systems theory", "Теорія розподілених систем"),
  slides: [
    lecture("cap-consistency", L("CAP, PACELC and consistency models", "CAP, PACELC і моделі узгодженості")),
    lecture("time-and-clocks", L("Time, clocks and ordering", "Час, годинники та впорядкування")),
    jsPractice({
      slug: "vector-clocks",
      title: L("Practice: Vector clocks", "Практика: Векторні годинники"),
      starter: `function simulate(processes, events) {
  const clocks = {};
  for (const e of events) clocks[e.id] = processes.map(() => 0);
  return clocks;
}

function compare(a, b) {
  return "concurrent";
}
` + CLOCK_DATA,
      solution: `function simulate(processes, events) {
  const current = Object.fromEntries(processes.map((p) => [p, processes.map(() => 0)]));
  const messages = {};
  const clocks = {};
  for (const e of events) {
    const i = processes.indexOf(e.proc);
    const clock = current[e.proc];
    if (e.type === "recv") {
      const sent = messages[e.msg];
      for (let k = 0; k < clock.length; k++) clock[k] = Math.max(clock[k], sent[k]);
    }
    clock[i]++;
    if (e.type === "send") messages[e.msg] = [...clock];
    clocks[e.id] = [...clock];
  }
  return clocks;
}

function compare(a, b) {
  const le = a.every((x, i) => x <= b[i]);
  const ge = a.every((x, i) => x >= b[i]);
  if (le && ge) return "equal";
  if (le) return "before";
  if (ge) return "after";
  return "concurrent";
}
` + CLOCK_DATA,
      expectedOutput: "e1 A local [1,0,0]\ne2 A send m1 [2,0,0]\ne3 B local [0,1,0]\ne4 B recv m1 [2,2,0]\ne5 B send m2 [2,3,0]\ne6 C local [0,0,1]\ne7 C recv m2 [2,3,2]\ne8 A local [3,0,0]\ne1 vs e7: before\ne7 vs e2: after\ne3 vs e2: concurrent\ne8 vs e7: concurrent\ne6 vs e4: concurrent\ne4 vs e4: equal\n",
    }),
    lecture("consensus-leader-election", L("Consensus, leader election and coordination services", "Консенсус, вибір лідера та сервіси координації")),
    jsPractice({
      slug: "quorum-reads",
      title: L("Practice: Quorum reads with read repair", "Практика: Кворумні читання з read repair"),
      starter: `function createStore(n) {
  const replicas = Array.from({ length: n }, () => new Map());
  return {
    write(key, value, targets) {
      for (const r of targets) replicas[r].set(key, value);
    },
    read(key, from) {
      const value = replicas[from[0]].get(key);
      return value === undefined ? "not found" : value;
    },
    dump(key) {
      return replicas.map((r, i) => "r" + i + "=" + r.get(key)).join(" ");
    },
  };
}
` + QUORUM_DATA,
      solution: `function createStore(n) {
  const replicas = Array.from({ length: n }, () => new Map());
  const versions = new Map();

  function write(key, value, targets) {
    const version = (versions.get(key) || 0) + 1;
    versions.set(key, version);
    for (const r of targets) replicas[r].set(key, { value, version });
  }

  function read(key, from) {
    let newest = null;
    for (const r of from) {
      const entry = replicas[r].get(key);
      if (entry && (!newest || entry.version > newest.version)) newest = entry;
    }
    if (!newest) return "not found";
    const repaired = [];
    for (const r of from) {
      const entry = replicas[r].get(key);
      if (!entry || entry.version < newest.version) {
        replicas[r].set(key, newest);
        repaired.push("r" + r);
      }
    }
    return newest.value + " v" + newest.version + (repaired.length ? " (repaired " + repaired.join(", ") + ")" : "");
  }

  function dump(key) {
    return replicas
      .map((r, i) => {
        const e = r.get(key);
        return "r" + i + "=" + (e ? e.value + "@" + e.version : "-");
      })
      .join(" ");
  }

  return { write, read, dump };
}
` + QUORUM_DATA,
      expectedOutput: "read r1,r2: milk,eggs v2 (repaired r2)\nr0=milk,eggs@2 r1=milk,eggs@2 r2=milk,eggs@2\nread r0,r1: milk,eggs v2\nread r0,r2: bread v3 (repaired r0)\nr0=bread@3 r1=milk,eggs@2 r2=bread@3\nread r1: not found\n",
    }),
    lecture("distributed-transactions", L("Distributed transactions: two-phase commit and sagas", "Розподілені транзакції: двофазна фіксація та саги")),
    quiz("distributed-quiz", L("Quiz: Distributed systems", "Квіз: Розподілені системи"), [
      q(
        "cap",
        L(
          "During a network partition, a CP system…",
          "Під час мережевого розділення CP-система…",
        ),
        [
          L("keeps answering every request with possibly stale data", "продовжує відповідати на кожен запит, можливо, застарілими даними"),
          L("refuses some requests rather than risk returning inconsistent data", "відмовляє в частині запитів, аби не ризикувати повернути неузгоджені дані"),
          L("loses all data", "втрачає всі дані"),
          L("stops being partition tolerant", "перестає бути стійкою до розділення"),
        ],
        "b",
      ),
      q(
        "pacelc",
        L(
          "What does PACELC add to CAP?",
          "Що PACELC додає до CAP?",
        ),
        [
          L("Latency versus consistency", "Затримка проти узгодженості"),
          L("A fourth property: price", "Четверту властивість: ціну"),
          L("Proof that CA systems exist at scale", "Доказ, що CA-системи існують у масштабі"),
          L("A consensus algorithm", "Алгоритм консенсусу"),
        ],
        "a",
        L("Even without a partition, a system trades latency against consistency", "Навіть без розділення система обирає між затримкою та узгодженістю"),
      ),
      q(
        "linearizable",
        L("Which task genuinely needs linearizability?", "Яка задача справді потребує лінеаризованості?"),
        [
          L("Counting views of a video", "Підрахунок переглядів відео"),
          L("Electing exactly one leader", "Вибір рівно одного лідера"),
          L("Showing the like count of a post", "Показ кількості вподобань допису"),
          L("Updating a user's avatar", "Оновлення аватара користувача"),
        ],
        "b",
        L("Electing exactly one leader / taking a distributed lock", "Вибір рівно одного лідера / взяття розподіленого блокування"),
      ),
      q(
        "clocks",
        L(
          "Why is \"last write wins by wall-clock timestamp\" risky across machines?",
          "Чому «останній запис виграє за часовою міткою годинника» ризиковано між машинами?",
        ),
        [
          L("Clocks drift and can jump", "Годинники дрейфують і можуть стрибати"),
          L("Timestamps take too much storage", "Часові мітки займають забагато місця"),
          L("NTP is forbidden in datacentres", "NTP заборонено в дата-центрах"),
          L("It's not risky", "Це не ризиковано"),
        ],
        "a",
        L("Clocks drift and can jump, so a later write may carry an earlier timestamp and be silently discarded", "Годинники дрейфують і можуть стрибати, тож пізніший запис може мати ранішу мітку й мовчки загубитися"),
      ),
      q(
        "vector",
        L(
          "Vector clocks [2,1,0] and [1,2,0] are…",
          "Векторні годинники [2,1,0] і [1,2,0] —…",
        ),
        [L("equal", "рівні"), L("the first happened before the second", "перший стався раніше за другий"), L("concurrent", "паралельні (concurrent)"), L("the second happened before the first", "другий стався раніше за перший")],
        "c",
      ),
      q(
        "raft",
        L(
          "A 5-node Raft cluster can keep accepting writes while how many nodes are down?",
          "Скільки вузлів може бути недоступно, щоб кластер Raft із 5 вузлів продовжував приймати записи?",
        ),
        [L("0", "0"), L("1", "1"), L("2", "2"), L("4", "4")],
        "c",
      ),
      q(
        "fencing",
        L(
          "A node with an expired lock lease wakes up from a long GC pause and writes to storage. What prevents damage?",
          "Вузол із протермінованою орендою блокування прокидається після довгої паузи GC і пише в сховище. Що запобігає шкоді?",
        ),
        [
          L("A longer lease", "Довша оренда"),
          L("Fencing tokens", "Fencing-токени"),
          L("Retrying the write", "Повтор запису"),
          L("Synchronised clocks", "Синхронізовані годинники"),
        ],
        "b",
        L("Fencing tokens: storage rejects writes with a token older than the latest it has seen", "Fencing-токени: сховище відхиляє записи з токеном, старішим за останній, який воно бачило"),
      ),
      q(
        "saga",
        L(
          "In an order saga, payment succeeded but reserving stock failed. What happens?",
          "У сазі замовлення оплата пройшла, але резервування товару не вдалося. Що відбувається?",
        ),
        [
          L("The database rolls back the payment automatically", "База автоматично відкочує оплату"),
          L("A compensating action refunds it", "Компенсаційна дія повертає гроші"),
          L("The saga waits forever", "Сага чекає вічно"),
          L("Two-phase commit kicks in", "Вмикається двофазна фіксація"),
        ],
        "b",
        L("A compensating action refunds the payment and the order is cancelled", "Компенсувальна дія повертає оплату, а замовлення скасовується"),
      ),
    ]),
  ],
};
