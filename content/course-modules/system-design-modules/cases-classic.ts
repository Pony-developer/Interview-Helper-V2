import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const SHORTENER_DATA = `
console.log("encode: " + [0, 61, 62, 3843, 3844, 56800235583].map(encode).join(" "));
console.log("decode: " + decode("Zz") + " " + decode("zZzZzZ"));

const s = createShortener(916132832); // 62^5: the first code has 6 characters
console.log(s.shorten("https://example.com/a"));
console.log(s.shorten("https://example.com/b"));
console.log(s.shorten("https://example.com/a"));
console.log(s.shorten("https://example.com/sale", "sale"));
console.log(s.shorten("https://example.com/other", "sale"));
console.log(s.shorten("https://example.com/c", "x!"));
for (const code of ["100000", "100001", "sale", "nope"]) console.log(code + " -> " + s.resolve(code));
`;

const FEED_DATA = `
const follows = {
  me: ["ann", "bob", "star"],
  kim: ["ann", "star", "pop"],
  lee: ["ann"],
};
const feeds = createFeedService(follows, new Set(["star", "pop"]));

const posts = [
  ["ann", "a1", 100], ["star", "s1", 105], ["bob", "b1", 110], ["pop", "p1", 115],
  ["ann", "a2", 120], ["star", "s2", 125], ["bob", "b2", 130], ["ann", "a3", 140],
];
for (const [author, id, ts] of posts) feeds.publish(author, id, ts);

const page1 = feeds.feed("me", 4, null);
console.log("me, page 1: " + page1.items.join(" ") + " next=" + page1.next);
const page2 = feeds.feed("me", 4, page1.next);
console.log("me, page 2: " + page2.items.join(" ") + " next=" + page2.next);
console.log("kim: " + feeds.feed("kim", 5, null).items.join(" "));
console.log("lee: " + feeds.feed("lee", 5, null).items.join(" "));
console.log(feeds.stats());
`;

export const casesClassicModule: ModuleDef = {
  slug: "sd-cases-classic",
  title: L("Case studies: the classics", "Кейси: класика"),
  slides: [
    lecture("design-url-shortener", L("Design a URL shortener", "Спроєктуйте скорочувач посилань")),
    jsPractice({
      slug: "base62-shortener",
      title: L("Practice: Base62 codes for a URL shortener", "Практика: Коди base62 для скорочувача посилань"),
      starter: `function encode(n) {
  return String(n);
}

function decode(code) {
  return Number(code);
}

function createShortener(startId) {
  const urls = new Map();
  let next = startId;
  return {
    shorten(url, alias) {
      const code = alias || encode(next++);
      urls.set(code, url);
      return code;
    },
    resolve: (code) => urls.get(code),
  };
}
` + SHORTENER_DATA,
      solution: `const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function encode(n) {
  if (n === 0) return "0";
  let code = "";
  while (n > 0) {
    code = ALPHABET[n % 62] + code;
    n = Math.floor(n / 62);
  }
  return code;
}

function decode(code) {
  let n = 0;
  for (const ch of code) n = n * 62 + ALPHABET.indexOf(ch);
  return n;
}

function createShortener(startId) {
  const byCode = new Map();
  const byUrl = new Map();
  let next = startId;
  return {
    shorten(url, alias) {
      if (alias !== undefined) {
        if (!/^[A-Za-z0-9_-]{3,30}$/.test(alias)) return "error: invalid alias";
        if (byCode.has(alias)) return "error: alias taken";
        byCode.set(alias, url);
        return alias;
      }
      if (byUrl.has(url)) return byUrl.get(url);
      const code = encode(next++);
      byCode.set(code, url);
      byUrl.set(url, code);
      return code;
    },
    resolve: (code) => byCode.get(code) || "404",
  };
}
` + SHORTENER_DATA,
      expectedOutput: "encode: 0 Z 10 ZZ 100 ZZZZZZ\ndecode: 3817 32974583811\n100000\n100001\n100000\nsale\nerror: alias taken\nerror: invalid alias\n100000 -> https://example.com/a\n100001 -> https://example.com/b\nsale -> https://example.com/sale\nnope -> 404\n",
    }),
    lecture("design-news-feed", L("Design a news feed", "Спроєктуйте стрічку новин")),
    jsPractice({
      slug: "hybrid-feed",
      title: L("Practice: A hybrid push/pull news feed", "Практика: Гібридна стрічка новин push/pull"),
      starter: `function createFeedService(follows, celebrities) {
  const posts = [];
  return {
    publish(author, id, ts) {
      posts.push({ author, id, ts });
    },
    feed(user, limit, before) {
      const items = posts
        .filter((p) => follows[user].includes(p.author))
        .sort((a, b) => b.ts - a.ts)
        .slice(0, limit);
      return { items: items.map((p) => p.id), next: null };
    },
    stats: () => "",
  };
}
` + FEED_DATA,
      solution: `function createFeedService(follows, celebrities) {
  const inbox = new Map(); // user -> posts pushed at write time, newest first
  const byAuthor = new Map(); // author -> own posts, newest first
  let fanoutWrites = 0;
  let pulls = 0;

  const followersOf = (author) => Object.keys(follows).filter((u) => follows[u].includes(author));

  function publish(author, id, ts) {
    const post = { author, id, ts };
    if (!byAuthor.has(author)) byAuthor.set(author, []);
    byAuthor.get(author).unshift(post);
    if (celebrities.has(author)) return; // too many followers: readers pull these posts
    for (const user of followersOf(author)) {
      if (!inbox.has(user)) inbox.set(user, []);
      inbox.get(user).unshift(post);
      fanoutWrites++;
    }
  }

  function feed(user, limit, before) {
    const lists = [inbox.get(user) || []];
    for (const author of follows[user]) {
      if (celebrities.has(author)) {
        lists.push(byAuthor.get(author) || []);
        pulls++;
      }
    }
    const items = lists
      .flat()
      .filter((p) => before === null || p.ts < before)
      .sort((a, b) => b.ts - a.ts)
      .slice(0, limit);
    const next = items.length === limit ? items[items.length - 1].ts : null;
    return { items: items.map((p) => p.id), next };
  }

  return { publish, feed, stats: () => "fan-out writes: " + fanoutWrites + ", celebrity pulls: " + pulls };
}
` + FEED_DATA,
      expectedOutput: "me, page 1: a3 b2 s2 a2 next=120\nme, page 2: b1 s1 a1 next=null\nkim: a3 s2 a2 p1 s1\nlee: a3 a2 a1\nfan-out writes: 11, celebrity pulls: 4\n",
    }),
    lecture("design-chat", L("Design a chat system", "Спроєктуйте чат")),
    lecture("design-notifications", L("Design a notification system", "Спроєктуйте систему сповіщень")),
    quiz("cases-classic-quiz", L("Quiz: Classic case studies", "Квіз: Класичні кейси"), [
      q(
        "redirect",
        L(
          "A URL shortener wants click analytics on every visit. Which redirect status fits better?",
          "Скорочувач посилань хоче аналітику кліків на кожен перехід. Який статус перенаправлення краще підходить?",
        ),
        [
          L("301, because browsers cache it and stop asking", "301, бо браузери його кешують і перестають питати"),
          L("302 (or 307), because every visit reaches the service", "302 (чи 307), бо кожен перехід доходить до сервісу"),
          L("200 with the long URL in the body", "200 з довгим URL у тілі"),
          L("404", "404"),
        ],
        "b",
      ),
      q(
        "short-codes",
        L("How many 7-character base62 codes exist?", "Скільки існує 7-символьних кодів base62?"),
        [L("About 3.5 million", "Близько 3,5 мільйона"), L("About 3.5 billion", "Близько 3,5 мільярда"), L("About 3.5 trillion", "Близько 3,5 трильйона"), L("About 62 million", "Близько 62 мільйонів")],
        "c",
      ),
      q(
        "fanout",
        L(
          "Why don't feeds push a celebrity's post into 50 million followers' timelines at write time?",
          "Чому стрічки не записують допис знаменитості в стрічки 50 мільйонів підписників у момент публікації?",
        ),
        [
          L("It's forbidden by GDPR", "Це заборонено GDPR"),
          L("It would cause 50 million writes", "Це 50 мільйонів записів"),
          L("Celebrities post too rarely", "Знаменитості публікують надто рідко"),
          L("Caches can't store posts", "Кеші не можуть зберігати дописи"),
        ],
        "b",
        L("One post would cause 50 million writes and a long delay; followers pull celebrity posts at read time instead", "Один допис спричинив би 50 мільйонів записів і довгу затримку; натомість підписники підтягують дописи знаменитостей під час читання"),
      ),
      q(
        "chat-routing",
        L(
          "User A's WebSocket is on chat server 3, user B's on server 7. How does A's message reach B?",
          "WebSocket користувача A — на чат-сервері 3, користувача B — на сервері 7. Як повідомлення A дістається B?",
        ),
        [
          L("Server 3 broadcasts it to every server", "Сервер 3 розсилає його на всі сервери"),
          L("Via a session registry to server 7", "Через реєстр сесій на сервер 7"),
          L("B polls server 3 every second", "B опитує сервер 3 щосекунди"),
          L("It's impossible with WebSockets", "Із WebSocket це неможливо"),
        ],
        "b",
        L("Server 3 stores it, looks up B's server in a session registry (or publishes to B's channel), and server 7 pushes it", "Сервер 3 зберігає його, знаходить сервер B у реєстрі сесій (або публікує в канал B), а сервер 7 надсилає його"),
      ),
      q(
        "chat-order",
        L("How do chat systems keep messages of one conversation in order?", "Як чат-системи зберігають порядок повідомлень однієї розмови?"),
        [
          L("By client wall-clock timestamps", "За мітками часу годинників клієнтів"),
          L("By a per-conversation sequence number", "За порядковим номером у межах розмови"),
          L("Alphabetically", "За абеткою"),
          L("Order doesn't matter in chat", "Порядок у чаті не важливий"),
        ],
        "b",
        L("By a per-conversation sequence number (or time-ordered ID) assigned by the server", "За порядковим номером у межах розмови (чи впорядкованим за часом ID), який призначає сервер"),
      ),
      q(
        "notif-dedupe",
        L(
          "The notification worker crashed after calling the push provider but before marking the job done. What prevents a duplicate push?",
          "Воркер сповіщень впав після виклику push-постачальника, але до позначення задачі виконаною. Що запобігає дублікату?",
        ),
        [
          L("Nothing can", "Нічого не допоможе"),
          L("An idempotency key", "Ключ ідемпотентності"),
          L("Sending twice on purpose", "Навмисно надсилати двічі"),
          L("A bigger queue", "Більша черга"),
        ],
        "b",
        L("An idempotency key per (notification, channel) checked before sending, with the provider's dedup where available", "Ключ ідемпотентності для кожної пари (сповіщення, канал), перевірений перед відправленням, плюс усунення дублікатів у постачальника, де воно є"),
      ),
      q(
        "notif-prefs",
        L("Which belong in a notification system design? (choose all)", "Що має бути в дизайні системи сповіщень? (оберіть усі)"),
        [
          L("User preferences and opt-outs per channel and category", "Налаштування користувача й відмови для кожного каналу та категорії"),
          L("Rate limits / quiet hours per user", "Ліміти частоти й тихі години для кожного користувача"),
          L("Retries with backoff and provider failover", "Повтори з затримкою та перемикання постачальників"),
          L("Sending every marketing email synchronously inside the checkout request", "Синхронне надсилання кожного маркетингового листа всередині запиту оформлення замовлення"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};
