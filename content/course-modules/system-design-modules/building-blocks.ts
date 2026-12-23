import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const SNOWFLAKE_DATA = `
const gen = createGenerator(7);
const t = 1735689600000; // 2025-01-01T00:00:00Z
const ids = [gen.next(t), gen.next(t), gen.next(t + 1)];
for (const id of ids) console.log(id + " " + describe(decode(id)));
console.log("increasing: " + ids.every((id, i) => i === 0 || id > ids[i - 1]));

let last;
for (let i = 0; i < 4097; i++) last = gen.next(t + 5);
console.log("after 4097 ids in one ms: " + describe(decode(last)));

try {
  gen.next(t);
  console.log("accepted a clock that went back");
} catch (e) {
  console.log("error: " + e.message);
}

function describe(d) {
  return "ts=" + d.timestamp + " machine=" + d.machine + " seq=" + d.sequence;
}
`;

const BLOOM_HASHES = `// Two independent 32-bit string hashes (FNV-1a with different seeds and a final mix).
function hashWithSeed(text, seed) {
  let h = seed;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return h >>> 0;
}
const hash1 = (text) => hashWithSeed(text, 0x811c9dc5);
const hash2 = (text) => hashWithSeed(text, 0x12345678);

`;

const BLOOM_DATA = `
const taken = Array.from({ length: 200 }, (_, i) => "user" + i * 7);
const filter = createBloom(2000, 4);
for (const name of taken) filter.add(name);

console.log("bits set: " + filter.bitsSet() + " of 2000");
for (const name of ["user0", "user693", "user1393", "alice", "user5"]) {
  console.log(name + ": " + (filter.mightContain(name) ? "maybe taken" : "definitely free"));
}
const missed = taken.filter((n) => !filter.mightContain(n)).length;
console.log("false negatives: " + missed);
let fp = 0;
for (let i = 0; i < 1000; i++) if (filter.mightContain("free-" + i)) fp++;
console.log("false positives: " + fp + " of 1000");
console.log("expected rate: " + (expectedRate(2000, 4, 200) * 100).toFixed(1) + "%");
`;

const SEARCH_DATA = `
const docs = [
  { id: 1, text: "Redis is an in-memory data store used as a cache" },
  { id: 2, text: "A cache in front of the database reduces read latency" },
  { id: 3, text: "Kafka is a distributed log for event streaming" },
  { id: 4, text: "The database replicates the log to followers; followers serve reads" },
  { id: 5, text: "Cache invalidation: delete the cache key after writing the database" },
];

const index = buildIndex(docs);
console.log("terms: " + index.termCount());
console.log("postings for 'cache': " + index.postings("cache"));
for (const query of ["cache database", "log", "Followers READS", "cache kafka", "the"]) {
  const hits = index.search(query);
  console.log(query + " -> " + (hits.length ? hits.map((h) => h.id + "(" + h.score.toFixed(3) + ")").join(" ") : "no results"));
}
`;

export const buildingBlocksModule: ModuleDef = {
  slug: "sd-building-blocks",
  title: L("Building blocks: IDs, sketches, search and geo", "Будівельні блоки: ID, скетчі, пошук і гео"),
  slides: [
    lecture("unique-ids", L("Generating unique IDs at scale", "Генерація унікальних ID у масштабі")),
    jsPractice({
      slug: "snowflake-ids",
      title: L("Practice: Snowflake IDs", "Практика: ID у стилі Snowflake"),
      starter: `function createGenerator(machine) {
  let counter = 0n;
  return { next: (now) => ++counter };
}

function decode(id) {
  return { timestamp: 0, machine: 0, sequence: Number(id) };
}
` + SNOWFLAKE_DATA,
      solution: `const EPOCH = 1704067200000n; // 2024-01-01T00:00:00Z
const MACHINE_BITS = 10n;
const SEQUENCE_BITS = 12n;
const MAX_SEQUENCE = (1n << SEQUENCE_BITS) - 1n;

function createGenerator(machine) {
  let lastTs = -1n;
  let sequence = 0n;
  return {
    next(now) {
      let ts = BigInt(now);
      if (ts < lastTs) throw new Error("clock moved backwards");
      if (ts === lastTs) {
        sequence++;
        if (sequence > MAX_SEQUENCE) {
          ts = lastTs + 1n; // the real generator would wait for the next millisecond
          sequence = 0n;
        }
      } else {
        sequence = 0n;
      }
      lastTs = ts;
      return ((ts - EPOCH) << (MACHINE_BITS + SEQUENCE_BITS)) | (BigInt(machine) << SEQUENCE_BITS) | sequence;
    },
  };
}

function decode(id) {
  return {
    timestamp: Number((id >> (MACHINE_BITS + SEQUENCE_BITS)) + EPOCH),
    machine: Number((id >> SEQUENCE_BITS) & ((1n << MACHINE_BITS) - 1n)),
    sequence: Number(id & MAX_SEQUENCE),
  };
}
` + SNOWFLAKE_DATA,
      expectedOutput: "132633958809628672 ts=1735689600000 machine=7 seq=0\n132633958809628673 ts=1735689600000 machine=7 seq=1\n132633958813822976 ts=1735689600001 machine=7 seq=0\nincreasing: true\nafter 4097 ids in one ms: ts=1735689600006 machine=7 seq=0\nerror: clock moved backwards\n",
    }),
    lecture("probabilistic-structures", L("Bloom filters, HyperLogLog and count-min sketch", "Фільтри Блума, HyperLogLog і count-min sketch")),
    jsPractice({
      slug: "bloom-filter",
      title: L("Practice: A Bloom filter", "Практика: Фільтр Блума"),
      starter: BLOOM_HASHES + `function createBloom(m, k) {
  const items = new Set();
  return {
    add: (item) => items.add(item),
    mightContain: (item) => items.has(item),
    bitsSet: () => items.size,
  };
}

function expectedRate(m, k, n) {
  return 0;
}
` + BLOOM_DATA,
      solution: BLOOM_HASHES + `function createBloom(m, k) {
  const bits = new Uint8Array(m);

  function positions(item) {
    const h1 = hash1(item);
    const h2 = (hash2(item) | 1) >>> 0; // odd, and kept unsigned
    const out = [];
    for (let i = 0; i < k; i++) out.push((h1 + i * h2) % m);
    return out;
  }

  return {
    add(item) {
      for (const p of positions(item)) bits[p] = 1;
    },
    mightContain(item) {
      return positions(item).every((p) => bits[p] === 1);
    },
    bitsSet: () => bits.reduce((sum, b) => sum + b, 0),
  };
}

function expectedRate(m, k, n) {
  return Math.pow(1 - Math.exp((-k * n) / m), k);
}
` + BLOOM_DATA,
      expectedOutput: "bits set: 665 of 2000\nuser0: maybe taken\nuser693: maybe taken\nuser1393: maybe taken\nalice: definitely free\nuser5: definitely free\nfalse negatives: 0\nfalse positives: 12 of 1000\nexpected rate: 1.2%\n",
    }),
    lecture("search-inverted-index", L("Search: inverted indexes, ranking and search clusters", "Пошук: інвертовані індекси, ранжування та пошукові кластери")),
    jsPractice({
      slug: "inverted-index",
      title: L("Practice: An inverted index with TF-IDF", "Практика: Інвертований індекс із TF-IDF"),
      starter: `function buildIndex(docs) {
  return {
    termCount: () => 0,
    postings: (term) => "",
    search(query) {
      return docs.filter((d) => d.text.includes(query)).map((d) => ({ id: d.id, score: 1 }));
    },
  };
}
` + SEARCH_DATA,
      solution: `const STOP_WORDS = new Set(["a", "an", "the", "is", "in", "of", "to", "as", "for", "after", "used"]);

function tokenize(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !STOP_WORDS.has(t));
}

function buildIndex(docs) {
  const index = new Map(); // term -> Map(docId -> term frequency)
  for (const doc of docs) {
    for (const term of tokenize(doc.text)) {
      if (!index.has(term)) index.set(term, new Map());
      const postings = index.get(term);
      postings.set(doc.id, (postings.get(doc.id) || 0) + 1);
    }
  }
  const n = docs.length;

  function search(query) {
    const terms = [...new Set(tokenize(query))];
    if (terms.length === 0 || terms.some((t) => !index.has(t))) return [];
    let candidates = [...index.get(terms[0]).keys()];
    for (const t of terms.slice(1)) candidates = candidates.filter((id) => index.get(t).has(id));
    return candidates
      .map((id) => ({
        id,
        score: terms.reduce((s, t) => s + index.get(t).get(id) * Math.log(n / index.get(t).size), 0),
      }))
      .sort((a, b) => b.score - a.score || a.id - b.id);
  }

  return {
    termCount: () => index.size,
    postings: (term) => [...index.get(term)].map(([id, tf]) => id + ":" + tf).join(" "),
    search,
  };
}
` + SEARCH_DATA,
      expectedOutput: "terms: 23\npostings for 'cache': 1:1 2:1 5:2\ncache database -> 5(1.532) 2(1.022)\nlog -> 3(0.916) 4(0.916)\nFollowers READS -> 4(4.828)\ncache kafka -> no results\nthe -> no results\n",
    }),
    lecture("geospatial", L("Geospatial indexing: geohashes, quadtrees and cells", "Геопросторове індексування: геохеші, квадродерева та комірки")),
    quiz("building-blocks-quiz", L("Quiz: Building blocks", "Квіз: Будівельні блоки"), [
      q(
        "auto-increment",
        L(
          "Why is a single database auto-increment a poor ID generator for a large sharded system?",
          "Чому автоінкремент однієї бази — поганий генератор ID для великої шардованої системи?",
        ),
        [
          L("It's a bottleneck", "Це вузьке місце"),
          L("Numbers are too small", "Числа замалі"),
          L("It's not unique", "Він не унікальний"),
          L("It's not sortable", "Його не можна сортувати"),
        ],
        "a",
        L("It's a central bottleneck and single point of failure, and it leaks business volume", "Це центральне вузьке місце й єдина точка відмови, і він видає обсяги бізнесу"),
      ),
      q(
        "uuid-index",
        L(
          "Random UUIDv4 primary keys in a B-tree index cause…",
          "Випадкові первинні ключі UUIDv4 в індексі B-дерева спричиняють…",
        ),
        [
          L("Scattered inserts", "Розкидані вставки"),
          L("Duplicate keys", "Дублікати ключів"),
          L("Faster inserts than sequential keys", "Швидші вставки, ніж з послідовними ключами"),
          L("No effect at all", "Жодного ефекту"),
        ],
        "a",
        L("Inserts scattered across the index, with page splits and poor cache locality", "Вставки, розкидані по всьому індексу, з розщепленням сторінок і поганою локальністю кешу"),
      ),
      q(
        "bloom",
        L("A Bloom filter says an item is NOT in the set. That answer is…", "Фільтр Блума каже, що елемента НЕМАЄ в множині. Ця відповідь…"),
        [L("always correct", "завжди правильна"), L("correct with high probability", "правильна з високою ймовірністю"), L("never reliable", "ніколи не надійна"), L("correct only after a rebuild", "правильна лише після перебудови")],
        "a",
      ),
      q(
        "hll",
        L(
          "You need the approximate number of unique visitors per day across billions of events, with tiny memory. What fits?",
          "Потрібна приблизна кількість унікальних відвідувачів за день на мільярдах подій із крихітною пам'яттю. Що підходить?",
        ),
        [L("A HashSet of user ids", "HashSet з id користувачів"), L("HyperLogLog", "HyperLogLog"), L("A Bloom filter", "Фільтр Блума"), L("A B-tree", "B-дерево")],
        "b",
      ),
      q(
        "inverted",
        L("What does an inverted index map?", "Що відображає інвертований індекс?"),
        [
          L("Documents to their terms", "Документи на їхні терми"),
          L("Terms to the documents", "Терми на документи"),
          L("Users to their sessions", "Користувачів на їхні сесії"),
          L("Keys to shards", "Ключі на шарди"),
        ],
        "b",
        L("Terms to the documents (and positions) that contain them", "Терми на документи (і позиції), що їх містять"),
      ),
      q(
        "idf",
        L("Why does TF-IDF give a low weight to a word like \"database\" in a database-only corpus?", "Чому TF-IDF дає низьку вагу слову «database» у корпусі суто про бази даних?"),
        [
          L("Because it appears in almost every document", "Бо воно є майже в кожному документі"),
          L("Because it's a long word", "Бо це довге слово"),
          L("Because it's a stop word in every language", "Бо це стоп-слово в будь-якій мові"),
          L("TF-IDF gives it a high weight", "TF-IDF дає йому велику вагу"),
        ],
        "a",
        L("Because it appears in almost every document, so it doesn't discriminate", "Бо воно є майже в кожному документі, тож нічого не розрізняє"),
      ),
      q(
        "geohash",
        L("Two places share a long geohash prefix. What does that tell you?", "Два місця мають довгий спільний префікс геохешу. Що це означає?"),
        [
          L("They are close to each other", "Вони близько одне до одного"),
          L("They are in the same country only", "Вони лише в одній країні"),
          L("Nothing", "Нічого"),
          L("They are far apart", "Вони далеко одне від одного"),
        ],
        "a",
      ),
      q(
        "geo-edge",
        L(
          "Why does a proximity search check the neighbouring geohash cells, not only the user's cell?",
          "Чому пошук поблизу перевіряє сусідні комірки геохешу, а не лише комірку користувача?",
        ),
        [
          L("Near places may be across a border", "Близьке місце може бути за межею"),
          L("To double the result count", "Щоб подвоїти кількість результатів"),
          L("Geohashes are random", "Геохеші випадкові"),
          L("It's not necessary", "Це не обов'язково"),
        ],
        "a",
        L("A nearby place can sit just across a cell boundary with a completely different prefix", "Близьке місце може бути одразу за межею комірки з зовсім іншим префіксом"),
      ),
    ]),
  ],
};
