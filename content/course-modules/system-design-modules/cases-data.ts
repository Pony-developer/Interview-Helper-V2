import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const AUTOCOMPLETE_DATA = `
const ac = createAutocomplete(3);
const queries = [
  ["system design", 120], ["system design interview", 80], ["sql join", 95], ["sql index", 60],
  ["system of a down", 40], ["systemd", 70], ["sql injection", 60], ["swift", 30],
];
for (const [term, count] of queries) ac.add(term, count);

for (const prefix of ["s", "sy", "sql", "sql i", "systemd", "x"]) {
  console.log(JSON.stringify(prefix) + " -> " + ac.suggest(prefix).join(", "));
}

// Trending: "sql index" gets searched a lot, and a new query appears.
ac.add("sql index", 50);
ac.add("swiftui", 200);
console.log("after updates:");
for (const prefix of ["s", "sql", "sw"]) console.log(JSON.stringify(prefix) + " -> " + ac.suggest(prefix).join(", "));
`;

const GEO_DATA = `
const places = [
  { name: "Cafe Aurora", lat: 50.4501, lng: 30.5234 },
  { name: "Book Corner", lat: 50.4512, lng: 30.5260 },
  { name: "Night Bakery", lat: 50.4547, lng: 30.5180 },
  { name: "River Pizza", lat: 50.4432, lng: 30.5301 },
  { name: "Station Diner", lat: 50.4410, lng: 30.4890 },
  { name: "Far Away Grill", lat: 50.5100, lng: 30.6000 },
];
for (const p of places) p.hash = geohash(p.lat, p.lng, 6);

const me = { lat: 50.4495, lng: 30.5250 };
for (const precision of [5, 6, 7]) console.log("precision " + precision + ": " + geohash(me.lat, me.lng, precision));
console.log("cells: " + searchCells(me.lat, me.lng, 6).join(" "));
for (const r of nearby(places, me, 1000, 6)) console.log(r.name + " " + r.distance + " m");
`;

export const casesDataModule: ModuleDef = {
  slug: "sd-cases-data",
  title: L("Case studies: search, media and location", "Кейси: пошук, медіа та геолокація"),
  slides: [
    lecture("design-autocomplete", L("Design search autocomplete", "Спроєктуйте автодоповнення пошуку")),
    jsPractice({
      slug: "autocomplete-trie",
      title: L("Practice: A trie with cached top-k suggestions", "Практика: Префіксне дерево з кешованим топ-k"),
      starter: `function createAutocomplete(k) {
  const counts = new Map();
  return {
    add(term, count) {
      counts.set(term, (counts.get(term) || 0) + count);
    },
    suggest(prefix) {
      return [...counts].filter(([t]) => t.startsWith(prefix)).map(([t, c]) => t + " (" + c + ")");
    },
  };
}
` + AUTOCOMPLETE_DATA,
      solution: `function createAutocomplete(k) {
  const root = { children: new Map(), top: [] };
  const totals = new Map();

  const better = (a, b) => b.count - a.count || (a.term < b.term ? -1 : 1);

  function add(term, count) {
    const total = (totals.get(term) || 0) + count;
    totals.set(term, total);
    let node = root;
    const path = [root];
    for (const ch of term) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), top: [] });
      node = node.children.get(ch);
      path.push(node);
    }
    for (const n of path) {
      n.top = n.top.filter((e) => e.term !== term);
      n.top.push({ term, count: total });
      n.top.sort(better);
      if (n.top.length > k) n.top.length = k;
    }
  }

  function suggest(prefix) {
    let node = root;
    for (const ch of prefix) {
      node = node.children.get(ch);
      if (!node) return [];
    }
    return node.top.map((e) => e.term + " (" + e.count + ")");
  }

  return { add, suggest };
}
` + AUTOCOMPLETE_DATA,
      expectedOutput: "\"s\" -> system design (120), sql join (95), system design interview (80)\n\"sy\" -> system design (120), system design interview (80), systemd (70)\n\"sql\" -> sql join (95), sql index (60), sql injection (60)\n\"sql i\" -> sql index (60), sql injection (60)\n\"systemd\" -> systemd (70)\n\"x\" -> \nafter updates:\n\"s\" -> swiftui (200), system design (120), sql index (110)\n\"sql\" -> sql index (110), sql join (95), sql injection (60)\n\"sw\" -> swiftui (200), swift (30)\n",
    }),
    lecture("design-web-crawler", L("Design a web crawler", "Спроєктуйте вебкраулер")),
    lecture("design-video-streaming", L("Design a video streaming platform", "Спроєктуйте платформу відеостримінгу")),
    lecture("design-proximity", L("Design a ride-hailing and proximity service", "Спроєктуйте сервіс таксі та пошуку поблизу")),
    jsPractice({
      slug: "geohash-nearby",
      title: L("Practice: Nearby search with geohashes", "Практика: Пошук поблизу з геохешами"),
      starter: `function geohash(lat, lng, precision) {
  return lat.toFixed(2) + "," + lng.toFixed(2);
}

function searchCells(lat, lng, precision) {
  return [geohash(lat, lng, precision)];
}

function nearby(places, me, radius, precision) {
  const cell = geohash(me.lat, me.lng, precision);
  return places.filter((p) => p.hash === cell).map((p) => ({ name: p.name, distance: 0 }));
}
` + GEO_DATA,
      solution: `const BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";

function geohash(lat, lng, precision) {
  let latRange = [-90, 90];
  let lngRange = [-180, 180];
  let hash = "";
  let bits = 0;
  let value = 0;
  let even = true; // even bits encode longitude
  while (hash.length < precision) {
    const range = even ? lngRange : latRange;
    const x = even ? lng : lat;
    const mid = (range[0] + range[1]) / 2;
    if (x >= mid) {
      value = value * 2 + 1;
      range[0] = mid;
    } else {
      value = value * 2;
      range[1] = mid;
    }
    even = !even;
    if (++bits === 5) {
      hash += BASE32[value];
      bits = 0;
      value = 0;
    }
  }
  return hash;
}

function searchCells(lat, lng, precision) {
  const totalBits = 5 * precision;
  const width = 360 / Math.pow(2, Math.ceil(totalBits / 2));
  const height = 180 / Math.pow(2, Math.floor(totalBits / 2));
  const cells = new Set();
  for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) cells.add(geohash(lat + dy * height, lng + dx * width, precision));
  return [...cells].sort();
}

function distance(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function nearby(places, me, radius, precision) {
  const cells = new Set(searchCells(me.lat, me.lng, precision));
  return places
    .filter((p) => cells.has(p.hash.slice(0, precision)))
    .map((p) => ({ name: p.name, distance: Math.round(distance(me, p)) }))
    .filter((p) => p.distance <= radius)
    .sort((a, b) => a.distance - b.distance);
}
` + GEO_DATA,
      expectedOutput: "precision 5: u8vxn\nprecision 6: u8vxn8\nprecision 7: u8vxn85\ncells: u8vwyr u8vwyx u8vwyz u8vxn2 u8vxn3 u8vxn8 u8vxn9 u8vxnb u8vxnc\nCafe Aurora 131 m\nBook Corner 202 m\nNight Bakery 762 m\n",
    }),
    quiz("cases-data-quiz", L("Quiz: Search, media and location", "Квіз: Пошук, медіа та геолокація"), [
      q(
        "typeahead-latency",
        L(
          "Autocomplete must answer within ~50 ms per keystroke. Which choices help? (choose all)",
          "Автодоповнення має відповідати за ~50 мс на кожне натискання. Що допоможе? (оберіть усі)",
        ),
        [
          L("Precomputed top-k suggestions stored at each trie node", "Заздалегідь обчислений топ-k підказок у кожному вузлі префіксного дерева"),
          L("Caching popular prefixes in the browser and at the CDN", "Кешування популярних префіксів у браузері й на CDN"),
          L("Debouncing keystrokes on the client", "Debounce натискань на клієнті"),
          L("Running a full-text scan of the query log on each keystroke", "Повне сканування журналу запитів на кожне натискання"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "crawler-politeness",
        L("What does crawler politeness mean?", "Що означає ввічливість (politeness) краулера?"),
        [
          L("Sending a thank-you header", "Надсилати заголовок подяки"),
          L("Limiting requests per host", "Обмежувати запити до хоста"),
          L("Crawling only at night", "Сканувати лише вночі"),
          L("Using HTTP/1.0", "Використовувати HTTP/1.0"),
        ],
        "b",
        L("Respecting robots.txt and limiting the request rate per host (one queue per host)", "Поважати robots.txt і обмежувати частоту запитів до кожного хоста (черга на хост)"),
      ),
      q(
        "crawler-dedupe",
        L(
          "How does a crawler avoid fetching the same URL twice among billions?",
          "Як краулер уникає повторного завантаження того самого URL серед мільярдів?",
        ),
        [
          L("Keep all URLs in a Python list", "Тримати всі URL у списку Python"),
          L("Normalise URLs and check a seen-set", "Нормалізувати URL і мати список побачених"),
          L("Never follow links", "Ніколи не переходити за посиланнями"),
          L("Ask the website", "Запитати сайт"),
        ],
        "b",
        L("Normalise URLs and check a seen-set (e.g. a Bloom filter or a sharded key-value store)", "Нормалізувати URL і перевіряти множину побачених (наприклад, фільтр Блума чи шардоване сховище «ключ-значення»)"),
      ),
      q(
        "abr",
        L("What is adaptive bitrate streaming?", "Що таке стримінг з адаптивним бітрейтом?"),
        [
          L("The server compresses the video live for each viewer", "Сервер стискає відео наживо для кожного глядача"),
          L("The player switches between qualities", "Плеєр перемикається між якостями"),
          L("Viewers pay more for higher bitrates", "Глядачі платять більше за вищий бітрейт"),
          L("A database feature", "Функція бази даних"),
        ],
        "b",
        L("The video is encoded at several qualities in short segments, and the player switches between them as bandwidth changes", "Відео закодовано в кількох якостях короткими сегментами, і плеєр перемикається між ними зі зміною пропускної здатності"),
      ),
      q(
        "transcoding",
        L("Why is video transcoding done asynchronously in a pipeline of workers?", "Чому перекодування відео виконують асинхронно в конвеєрі воркерів?"),
        [
          L("It's slow and CPU-heavy", "Воно повільне й важке для CPU"),
          L("Browsers require it", "Цього вимагають браузери"),
          L("It must be done after every view", "Його треба робити після кожного перегляду"),
          L("Transcoding is instant", "Перекодування миттєве"),
        ],
        "a",
        L("It's slow and CPU-heavy; splitting the video into chunks lets many workers encode in parallel", "Воно повільне й важке для CPU; розбиття відео на шматки дає змогу багатьом воркерам кодувати паралельно"),
      ),
      q(
        "driver-location",
        L(
          "1 M drivers send their location every 4 s. Where should current locations live?",
          "1 млн водіїв надсилають місцезнаходження кожні 4 с. Де мають жити поточні позиції?",
        ),
        [
          L("A relational table updated in place with a B-tree index on lat/lng", "Реляційна таблиця, що оновлюється на місці, з індексом B-дерева на lat/lng"),
          L("An in-memory geo index", "Геоіндекс у пам'яті"),
          L("Object storage", "Об'єктне сховище"),
          L("A data warehouse", "Сховище даних"),
        ],
        "b",
        L("An in-memory geo index (e.g. Redis geo or cells → driver sets), sharded by region, with TTLs", "Геоіндекс у пам'яті (наприклад, Redis geo чи комірки → множини водіїв), шардований за регіоном, із TTL"),
      ),
      q(
        "matching",
        L(
          "Two riders are offered the same driver at the same moment. How do you prevent a double assignment?",
          "Двом пасажирам одночасно пропонують того самого водія. Як запобігти подвійному призначенню?",
        ),
        [
          L("Hope it's rare", "Сподіватися, що це рідко"),
          L("Reserve the driver atomically", "Атомарно зарезервувати водія"),
          L("Let both riders get in the car", "Хай обидва пасажири сідають в авто"),
          L("Use a bigger cache", "Використати більший кеш"),
        ],
        "b",
        L("An atomic conditional update or lock on the driver's state (available → reserved), with a timeout if the driver doesn't accept", "Атомарне умовне оновлення чи блокування стану водія (вільний → зарезервований) з тайм-аутом, якщо водій не прийме"),
      ),
    ]),
  ],
};
