import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const HASH = `// 32-bit FNV-1a with a final mix: a fast, well-spread hash of a string.
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Final mixing step (from MurmurHash3), so similar strings land far apart.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

`;

const RING_DATA = `
const keys = Array.from({ length: 2000 }, (_, i) => "user:" + i);
const ring = createRing(100);
for (const node of ["cache-a", "cache-b", "cache-c"]) ring.addNode(node);

function placement() {
  return new Map(keys.map((k) => [k, ring.lookup(k)]));
}

function counts(map) {
  const c = {};
  for (const node of map.values()) c[node] = (c[node] || 0) + 1;
  return Object.keys(c).sort().map((n) => n + "=" + c[n]).join(" ");
}

function moved(before, after) {
  let n = 0;
  for (const [k, node] of before) if (after.get(k) !== node) n++;
  return n;
}

const p1 = placement();
console.log("3 nodes: " + counts(p1));

ring.addNode("cache-d");
const p2 = placement();
const toD = keys.filter((k) => p1.get(k) !== p2.get(k)).every((k) => p2.get(k) === "cache-d");
console.log("add cache-d: moved " + moved(p1, p2) + " keys, all to cache-d: " + toD);
console.log("4 nodes: " + counts(p2));

ring.removeNode("cache-b");
const p3 = placement();
const fromB = keys.filter((k) => p2.get(k) !== p3.get(k)).every((k) => p2.get(k) === "cache-b");
console.log("remove cache-b: moved " + moved(p2, p3) + " keys, all from cache-b: " + fromB);
console.log("3 nodes: " + counts(p3));
`;

export const replicationShardingModule: ModuleDef = {
  slug: "sd-replication-sharding",
  title: L("Replication and sharding", "Реплікація та шардування"),
  slides: [
    lecture("replication", L("Replication: leaders, followers and lag", "Реплікація: лідери, послідовники та відставання")),
    lecture("partitioning", L("Partitioning (sharding): keys, hot spots and rebalancing", "Партиціювання (шардування): ключі, гарячі точки та перебалансування")),
    lecture("consistent-hashing", L("Consistent hashing", "Консистентне хешування")),
    jsPractice({
      slug: "hash-ring",
      title: L("Practice: A consistent hash ring", "Практика: Кільце консистентного хешування"),
      starter: HASH + `// Modulo hashing: almost every key moves when the number of nodes changes.
function createRing(vnodes) {
  const nodes = [];
  return {
    addNode(name) {
      nodes.push(name);
    },
    removeNode(name) {
      nodes.splice(nodes.indexOf(name), 1);
    },
    lookup(key) {
      return nodes[hash(key) % nodes.length];
    },
  };
}
` + RING_DATA,
      solution: HASH + `function createRing(vnodes) {
  let points = []; // sorted by position: { pos, node }

  function addNode(name) {
    for (let i = 0; i < vnodes; i++) points.push({ pos: hash(name + "#" + i), node: name });
    points.sort((a, b) => a.pos - b.pos);
  }

  function removeNode(name) {
    points = points.filter((p) => p.node !== name);
  }

  function lookup(key) {
    const h = hash(key);
    let lo = 0;
    let hi = points.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (points[mid].pos < h) lo = mid + 1;
      else hi = mid;
    }
    return points[lo === points.length ? 0 : lo].node;
  }

  return { addNode, removeNode, lookup };
}
` + RING_DATA,
      expectedOutput: "3 nodes: cache-a=752 cache-b=624 cache-c=624\nadd cache-d: moved 473 keys, all to cache-d: true\n4 nodes: cache-a=584 cache-b=462 cache-c=481 cache-d=473\nremove cache-b: moved 462 keys, all from cache-b: true\n3 nodes: cache-a=754 cache-c=655 cache-d=591\n",
    }),
    quiz("replication-sharding-quiz", L("Quiz: Replication and sharding", "Квіз: Реплікація та шардування"), [
      q(
        "async-repl",
        L(
          "The primary fails right after acknowledging a write, using asynchronous replication. What can happen?",
          "Основний вузол падає одразу після підтвердження запису; реплікація асинхронна. Що може статися?",
        ),
        [
          L("Nothing: async replication never loses data", "Нічого: асинхронна реплікація ніколи не втрачає даних"),
          L("The acknowledged write may be lost", "Підтверджений запис може зникнути"),
          L("All followers will be corrupted", "Усі послідовники будуть пошкоджені"),
          L("Writes become synchronous automatically", "Записи автоматично стають синхронними"),
        ],
        "b",
        L("The write may be lost if no follower received it before the failover", "Запис може загубитися, якщо жоден послідовник не отримав його до перемикання"),
      ),
      q(
        "read-your-writes",
        L(
          "A user updates their bio and refreshes, but sees the old bio (reads go to replicas). Which guarantee is missing?",
          "Користувач оновлює опис профілю, оновлює сторінку й бачить старий опис (читання йдуть на репліки). Якої гарантії бракує?",
        ),
        [L("Read-your-writes", "Read-your-writes (читання власних записів)"), L("Atomicity", "Атомарність"), L("Partition tolerance", "Стійкості до розділення"), L("Durability", "Довговічності")],
        "a",
      ),
      q(
        "multi-leader",
        L("What is the main new problem with multi-leader replication?", "Яка головна нова проблема мультилідерної реплікації?"),
        [
          L("Reads become impossible", "Читання стає неможливим"),
          L("Concurrent writes can conflict", "Одночасні записи можуть конфліктувати"),
          L("It can't run across datacentres", "Вона не працює між дата-центрами"),
          L("It needs a single global lock", "Їй потрібне єдине глобальне блокування"),
        ],
        "b",
        L("Concurrent writes to the same data in different leaders conflict and must be resolved", "Паралельні записи тих самих даних у різних лідерах конфліктують, і їх треба розв'язувати"),
      ),
      q(
        "shard-key",
        L(
          "A multi-tenant SaaS app queries almost everything within one tenant. What is a good shard key?",
          "Мультиорендний SaaS-застосунок майже всі запити робить у межах одного орендаря. Який ключ шарда добрий?",
        ),
        [L("created_at", "created_at"), L("tenant_id", "tenant_id"), L("country", "country"), L("A random number per row", "Випадкове число на рядок")],
        "b",
      ),
      q(
        "hot-shard",
        L(
          "Sharding by date puts all of today's writes on one shard. What is this problem called?",
          "Шардування за датою спрямовує всі сьогоднішні записи на один шард. Як називається ця проблема?",
        ),
        [L("A hot spot (hot partition)", "Гаряча точка (гаряча партиція)"), L("Split brain", "Split brain"), L("Replication lag", "Відставання реплікації"), L("Write skew", "Перекіс запису")],
        "a",
      ),
      q(
        "consistent",
        L(
          "With consistent hashing and N nodes, roughly what share of keys moves when one node is added?",
          "Яка приблизно частка ключів переїжджає при додаванні одного вузла з консистентним хешуванням і N вузлами?",
        ),
        [L("All of them", "Усі"), L("About half", "Приблизно половина"), L("About 1/(N+1)", "Приблизно 1/(N+1)"), L("None", "Жодного")],
        "c",
      ),
      q(
        "vnodes",
        L("Why do consistent hash rings use virtual nodes? (choose all)", "Навіщо кільця консистентного хешування використовують віртуальні вузли? (оберіть усі)"),
        [
          L("To spread keys more evenly across nodes", "Щоб рівномірніше розподілити ключі між вузлами"),
          L("To spread the load of a failed node over many nodes instead of one neighbour", "Щоб навантаження вузла, що впав, розподілилося між багатьма вузлами, а не одним сусідом"),
          L("To give bigger machines proportionally more keys", "Щоб більші машини отримували пропорційно більше ключів"),
          L("To encrypt keys", "Щоб шифрувати ключі"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "cross-shard",
        L(
          "Which query becomes expensive after sharding users by user_id?",
          "Який запит стає дорогим після шардування користувачів за user_id?",
        ),
        [
          L("Get the profile of user 42", "Отримати профіль користувача 42"),
          L("Update the email of user 42", "Оновити email користувача 42"),
          L("Find all users who signed up yesterday", "Знайти всіх користувачів, що зареєструвалися вчора"),
          L("List the orders of user 42, if orders are sharded by user_id too", "Показати замовлення користувача 42, якщо замовлення теж шардовані за user_id"),
        ],
        "c",
      ),
    ]),
  ],
};
