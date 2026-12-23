import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const LSM_DATA = `
const db = createStore(3);
db.put("apple", 1);
db.put("cherry", 3);
db.put("banana", 2);
db.put("apple", 10);
db.remove("banana");
db.put("date", 4);
db.put("elder", 5);

const show = () => ["apple", "banana", "cherry", "date", "elder", "fig"].map((k) => k + "=" + db.get(k)).join(" ");
console.log(show());
console.log(db.describe());
db.compact();
console.log(db.describe());
console.log(show());
`;

export const databasesModule: ModuleDef = {
  slug: "sd-databases",
  title: L("Data storage", "Зберігання даних"),
  slides: [
    lecture("data-models", L("Relational and NoSQL data models", "Реляційні та NoSQL-моделі даних")),
    lecture("storage-engines", L("Inside a database: indexes, B-trees, LSM-trees and the WAL", "Усередині бази: індекси, B-дерева, LSM-дерева та WAL")),
    jsPractice({
      slug: "lsm-store",
      title: L("Practice: A tiny LSM-tree store", "Практика: Крихітне сховище на LSM-дереві"),
      starter: `function createStore(memtableLimit) {
  const data = new Map();
  return {
    put(key, value) {
      data.set(key, value);
    },
    remove(key) {
      data.delete(key);
    },
    get(key) {
      return data.has(key) ? data.get(key) : null;
    },
    describe() {
      return "memtable: " + [...data.keys()].join(" ");
    },
    compact() {},
  };
}
` + LSM_DATA,
      solution: `const TOMBSTONE = Symbol("tombstone");

function createStore(memtableLimit) {
  let memtable = new Map();
  let sstables = []; // newest first; each is a sorted array of [key, value]

  function flush() {
    const table = [...memtable.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    sstables.unshift(table);
    memtable = new Map();
  }

  function write(key, value) {
    memtable.set(key, value);
    if (memtable.size >= memtableLimit) flush();
  }

  function find(key) {
    if (memtable.has(key)) return memtable.get(key);
    for (const table of sstables) {
      let lo = 0;
      let hi = table.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (table[mid][0] === key) return table[mid][1];
        if (table[mid][0] < key) lo = mid + 1;
        else hi = mid - 1;
      }
    }
    return undefined;
  }

  const show = (v) => (v === TOMBSTONE ? "(tombstone)" : String(v));
  const fmt = (entries) => entries.map(([k, v]) => k + "=" + show(v)).join(" ");

  return {
    put: (key, value) => write(key, value),
    remove: (key) => write(key, TOMBSTONE),
    get(key) {
      const v = find(key);
      return v === undefined || v === TOMBSTONE ? null : v;
    },
    describe() {
      const mem = [...memtable.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
      return "memtable: " + fmt(mem) + " | sstables: " + sstables.map((t) => "[" + fmt(t) + "]").join(" ");
    },
    compact() {
      const merged = new Map();
      for (const table of [...sstables].reverse()) for (const [k, v] of table) merged.set(k, v);
      const table = [...merged.entries()].filter(([, v]) => v !== TOMBSTONE).sort(([a], [b]) => (a < b ? -1 : 1));
      sstables = [table];
    },
  };
}
` + LSM_DATA,
      expectedOutput: "apple=10 banana=null cherry=3 date=4 elder=5 fig=null\nmemtable: elder=5 | sstables: [apple=10 banana=(tombstone) date=4] [apple=1 banana=2 cherry=3]\nmemtable: elder=5 | sstables: [apple=10 cherry=3 date=4]\napple=10 banana=null cherry=3 date=4 elder=5 fig=null\n",
    }),
    lecture("transactions-isolation", L("Transactions, isolation levels and concurrency control", "Транзакції, рівні ізоляції та керування конкурентністю")),
    lecture("specialised-storage", L("Object storage, search, time series, analytics: choosing storage", "Об'єктне сховище, пошук, часові ряди, аналітика: як обрати сховище")),
    quiz("databases-quiz", L("Quiz: Data storage", "Квіз: Зберігання даних"), [
      q(
        "relational-fit",
        L(
          "Orders, customers, invoices and payments with many relationships and money moving between them. What is the natural default?",
          "Замовлення, клієнти, рахунки та платежі з багатьма зв'язками й рухом грошей між ними. Що буде природним вибором за замовчуванням?",
        ),
        [
          L("A relational database", "Реляційна база"),
          L("A key-value cache", "Кеш «ключ-значення»"),
          L("A time-series database", "База часових рядів"),
          L("Object storage", "Об'єктне сховище"),
        ],
        "a",
        L("A relational database with transactions", "Реляційна база з транзакціями"),
      ),
      q(
        "lsm",
        L("Why are LSM-tree stores (Cassandra, RocksDB) good at write-heavy workloads?", "Чому сховища на LSM-деревах (Cassandra, RocksDB) добре справляються з великою кількістю записів?"),
        [
          L("They update pages in place on disk", "Вони оновлюють сторінки на диску на місці"),
          L("Writes go to a sequential log", "Записи йдуть у послідовний журнал"),
          L("They don't store data on disk", "Вони не зберігають дані на диску"),
          L("They forbid deletes", "Вони забороняють видалення"),
        ],
        "b",
        L("Writes go to memory and a sequential log, and are flushed as sorted files in the background", "Записи йдуть у пам'ять і послідовний журнал, а у фоні скидаються як відсортовані файли"),
      ),
      q(
        "index-cost",
        L("What is the cost of adding many secondary indexes to a table?", "Яка ціна додавання багатьох вторинних індексів до таблиці?"),
        [
          L("Reads become slower", "Читання сповільнюються"),
          L("Writes become slower", "Записи сповільнюються"),
          L("Transactions stop working", "Транзакції перестають працювати"),
          L("Nothing", "Жодної"),
        ],
        "b",
        L("Writes become slower and storage grows, because every index is updated on each write", "Записи сповільнюються, а сховище росте, бо кожен індекс оновлюється при кожному записі"),
      ),
      q(
        "isolation",
        L(
          "Two transactions read the same stock count (1), both decide to sell, both write 0. Which anomaly is this?",
          "Дві транзакції читають ту саму кількість на складі (1), обидві вирішують продати й обидві записують 0. Що це за аномалія?",
        ),
        [L("Dirty read", "Брудне читання"), L("Lost update", "Втрачене оновлення"), L("Phantom read", "Фантомне читання"), L("Deadlock", "Взаємне блокування")],
        "b",
      ),
      q(
        "fix-lost-update",
        L("Which fix prevents that anomaly? (choose all)", "Що запобіжить цій аномалії? (оберіть усі)"),
        [
          L("UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0 (an atomic conditional update)", "UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0 (атомарне умовне оновлення)"),
          L("SELECT … FOR UPDATE before deciding", "SELECT … FOR UPDATE перед ухваленням рішення"),
          L("Optimistic locking with a version column", "Оптимістичне блокування зі стовпцем версії"),
          L("Reading from a replica", "Читання з репліки"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "blobs",
        L("Where should a service store user-uploaded videos?", "Де сервіс має зберігати відео, завантажені користувачами?"),
        [
          L("In a BLOB column of the relational database", "У BLOB-стовпці реляційної бази"),
          L("In object storage", "В об'єктному сховищі"),
          L("On the local disk of the web server", "На локальному диску вебсервера"),
          L("In Redis", "У Redis"),
        ],
        "b",
        L("In object storage, with metadata and the object key in the database", "В об'єктному сховищі, а метадані й ключ об'єкта — в базі даних"),
      ),
      q(
        "search",
        L(
          "Users need full-text search with typo tolerance and relevance ranking over product descriptions. What do you add?",
          "Користувачам потрібен повнотекстовий пошук зі стійкістю до одруківок і ранжуванням за релевантністю в описах товарів. Що ви додасте?",
        ),
        [
          L("LIKE '%term%' on the main database", "LIKE '%term%' в основній базі"),
          L("A search engine", "Пошуковий рушій"),
          L("A bigger cache", "Більший кеш"),
          L("A graph database", "Графову базу"),
        ],
        "b",
        L("A search engine (Elasticsearch/OpenSearch) fed from the database by change events", "Пошуковий рушій (Elasticsearch/OpenSearch), що наповнюється з бази подіями змін"),
      ),
      q(
        "oltp-olap",
        L("Why run analytics on a separate data warehouse rather than the production database?", "Чому аналітику запускають в окремому сховищі даних, а не в робочій базі?"),
        [
          L("Big scans don't slow down users", "Великі сканування не гальмують користувачів"),
          L("Production databases can't run GROUP BY", "Робочі бази не вміють виконувати GROUP BY"),
          L("Warehouses are always cheaper per query", "Сховища даних завжди дешевші за запит"),
          L("It is required by SQL", "Цього вимагає SQL"),
        ],
        "a",
        L("Warehouses are column-oriented and built for big scans, and heavy queries don't slow down users", "Сховища даних колонкові й створені для великих сканувань, а важкі запити не сповільнюють користувачів"),
      ),
    ]),
  ],
};
