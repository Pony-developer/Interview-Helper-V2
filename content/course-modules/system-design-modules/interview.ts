import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const LEADERBOARD_DATA = `
const lb = createLeaderboard();
const events = [["ann", 100], ["bob", 250], ["cid", 250], ["dan", 80], ["eve", 300], ["ann", 150], ["dan", -30], ["fay", 250]];
for (const [player, delta] of events) lb.addScore(player, delta);

console.log("top 4:");
for (const line of lb.top(4)) console.log("  " + line);
for (const player of ["eve", "fay", "dan", "zed"]) console.log(lb.rank(player));
console.log("around cid: " + lb.around("cid", 1).join(", "));
console.log("around eve: " + lb.around("eve", 2).join(", "));
`;

export const interviewModule: ModuleDef = {
  slug: "sd-interview",
  title: L("The system design interview", "Співбесіда з проєктування систем"),
  slides: [
    lecture("interview-playbook", L("The interview playbook: before, during and after", "План дій на співбесіді: до, під час і після")),
    lecture("tradeoffs-cheat-sheet", L("Cheat sheet: trade-offs, numbers and building blocks", "Шпаргалка: компроміси, числа та будівельні блоки")),
    lecture("mistakes-and-levels", L("Common mistakes and what each level is expected to show", "Типові помилки та що очікують від кожного рівня")),
    lecture("mock-interviews", L("Mock interviews: a distributed cache, a metrics system and a leaderboard", "Пробні співбесіди: розподілений кеш, система метрик і таблиця лідерів")),
    jsPractice({
      slug: "leaderboard",
      title: L("Practice: A game leaderboard", "Практика: Таблиця лідерів гри"),
      starter: `function createLeaderboard() {
  const scores = {};
  return {
    addScore(player, delta) {
      scores[player] = delta;
    },
    top(n) {
      return Object.entries(scores).slice(0, n).map(([p, s]) => p + " " + s);
    },
    rank: (player) => player,
    around: (player, k) => [player],
  };
}
` + LEADERBOARD_DATA,
      solution: `function createLeaderboard() {
  const scores = new Map();

  function sorted() {
    return [...scores].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  }

  // Standard competition ranking: equal scores share a rank, the next rank skips (1, 2, 2, 4).
  function rankOf(list, i) {
    return list.findIndex(([, s]) => s === list[i][1]) + 1;
  }

  return {
    addScore(player, delta) {
      scores.set(player, (scores.get(player) || 0) + delta);
    },
    top(n) {
      const list = sorted();
      return list.slice(0, n).map(([p, s], i) => rankOf(list, i) + ". " + p + " " + s);
    },
    rank(player) {
      const list = sorted();
      const i = list.findIndex(([p]) => p === player);
      if (i === -1) return player + ": not ranked";
      return player + ": rank " + rankOf(list, i) + " of " + list.length + ", score " + list[i][1];
    },
    around(player, k) {
      const list = sorted();
      const i = list.findIndex(([p]) => p === player);
      return list.slice(Math.max(0, i - k), i + k + 1).map(([p, s]) => p + " " + s);
    },
  };
}
` + LEADERBOARD_DATA,
      expectedOutput: "top 4:\n  1. eve 300\n  2. ann 250\n  2. bob 250\n  2. cid 250\neve: rank 1 of 6, score 300\nfay: rank 2 of 6, score 250\ndan: rank 6 of 6, score 50\nzed: not ranked\naround cid: bob 250, cid 250, fay 250\naround eve: eve 300, ann 250, bob 250\n",
    }),
    quiz("interview-quiz", L("Quiz: The interview", "Квіз: Співбесіда"), [
      q(
        "start",
        L("What should the first five minutes of a design interview mostly be about?", "Чому мають бути присвячені перші п'ять хвилин співбесіди з проєктування?"),
        [
          L("Drawing the full architecture", "Малюванню повної архітектури"),
          L("Clarifying scope and scale", "Уточненню обсягу й масштабу"),
          L("Writing code", "Написанню коду"),
          L("Listing every technology you know", "Переліку всіх технологій, які ви знаєте"),
        ],
        "b",
        L("Clarifying scope, users, scale and the most important non-functional requirements", "Уточненню обсягу, користувачів, масштабу й найважливіших нефункціональних вимог"),
      ),
      q(
        "unknown",
        L(
          "The interviewer asks about a technology you've never used. What is the best response?",
          "Інтерв'юер питає про технологію, якою ви ніколи не користувалися. Яка найкраща відповідь?",
        ),
        [
          L("Pretend you know it well", "Вдати, що добре її знаєте"),
          L("Admit it and reason aloud", "Визнати й міркувати вголос"),
          L("Change the subject", "Змінити тему"),
          L("Refuse to answer", "Відмовитися відповідати"),
        ],
        "b",
        L("Say so honestly and reason from first principles about what such a component must do", "Чесно сказати про це й міркувати з базових принципів, що такий компонент має робити"),
      ),
      q(
        "overengineering",
        L(
          "Requirements say 200 requests per second. A candidate proposes 15 microservices, Kafka, Cassandra and a service mesh. What is the main problem?",
          "Вимоги кажуть: 200 запитів за секунду. Кандидат пропонує 15 мікросервісів, Kafka, Cassandra і service mesh. У чому головна проблема?",
        ),
        [
          L("Nothing: more components means more scalable", "Жодної: більше компонентів — більше масштабованості"),
          L("Over-engineering", "Переускладнення"),
          L("Kafka can't handle 200 requests per second", "Kafka не витримає 200 запитів за секунду"),
          L("Microservices are always wrong", "Мікросервіси — це завжди помилка"),
        ],
        "b",
        L("Over-engineering: complexity without a requirement that justifies it", "Переускладнення: складність без вимоги, що її виправдовує"),
      ),
      q(
        "senior",
        L("Which behaviours signal a senior-level candidate? (choose all)", "Яка поведінка сигналізує про кандидата рівня senior? (оберіть усі)"),
        [
          L("Driving the discussion and prioritising the hardest parts", "Вести обговорення й пріоритезувати найскладніші частини"),
          L("Discussing failure modes, operations and evolution unprompted", "Без підказки обговорювати режими відмов, експлуатацію й розвиток"),
          L("Quantifying decisions with estimates", "Підкріплювати рішення оцінками"),
          L("Insisting there is only one correct design", "Наполягати, що є лише один правильний дизайн"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "leaderboard",
        L(
          "A real-time leaderboard for 50 million players must return a player's rank instantly. What is a natural fit?",
          "Таблиця лідерів у реальному часі для 50 мільйонів гравців має миттєво повертати ранг гравця. Що природно підходить?",
        ),
        [
          L("SELECT COUNT(*) WHERE score > ? on every request", "SELECT COUNT(*) WHERE score > ? на кожен запит"),
          L("A Redis sorted set", "Впорядкована множина Redis"),
          L("A Bloom filter", "Фільтр Блума"),
          L("Object storage", "Об'єктне сховище"),
        ],
        "b",
        L("A Redis sorted set (ZINCRBY, ZREVRANK, ZREVRANGE), sharded if needed", "Впорядкована множина Redis (ZINCRBY, ZREVRANK, ZREVRANGE), за потреби шардована"),
      ),
      q(
        "cache-design",
        L(
          "Designing a distributed cache, which choices are reasonable? (choose all)",
          "Які рішення розумні під час проєктування розподіленого кешу? (оберіть усі)",
        ),
        [
          L("Consistent hashing to spread keys over nodes", "Консистентне хешування для розподілу ключів між вузлами"),
          L("LRU eviction with TTLs", "Витіснення LRU з TTL"),
          L("Replicas for hot keys and availability", "Репліки для гарячих ключів і доступності"),
          L("Two-phase commit on every SET", "Двофазна фіксація на кожен SET"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "metrics-store",
        L(
          "A metrics system ingests 10 million data points per second. Which storage approach fits?",
          "Система метрик приймає 10 мільйонів точок даних за секунду. Який підхід до зберігання підходить?",
        ),
        [
          L("A row per point in a single relational table with many indexes", "Рядок на точку в одній реляційній таблиці з багатьма індексами"),
          L("A time-series store", "Сховище часових рядів"),
          L("A graph database", "Графова база"),
          L("A cache only", "Лише кеш"),
        ],
        "b",
        L("A time-series store: append-only, compressed, partitioned by series and time, with downsampling", "Сховище часових рядів: лише для додавання, стиснуте, партиціоноване за рядом і часом, із проріджуванням"),
      ),
      q(
        "wrap-up",
        L("What belongs in a strong wrap-up at the end of the interview?", "Що має бути в сильному підсумку наприкінці співбесіди?"),
        [
          L("A summary and the main bottlenecks", "Підсумок і головні вузькі місця"),
          L("An apology for not finishing", "Вибачення, що не встигли"),
          L("A list of technologies used", "Список використаних технологій"),
          L("Nothing: stop when time is up", "Нічого: зупинитися, коли час вийшов"),
        ],
        "a",
        L("A summary, the main bottlenecks, failure handling, monitoring and what you'd improve next", "Підсумок, головні вузькі місця, обробка відмов, моніторинг і що б ви покращили далі"),
      ),
      q(
        "estimate-use",
        L(
          "Your estimate gives 40 writes/s and 4,000 reads/s. What is a sensible conclusion?",
          "Ваша оцінка дає 40 записів/с і 4 000 читань/с. Який висновок розумний?",
        ),
        [
          L("Shard the database across 100 nodes immediately", "Негайно шардувати базу на 100 вузлів"),
          L("One primary handles the writes easily", "Один основний вузол легко витримає записи"),
          L("Use a multi-leader setup across five regions", "Зробити схему з кількома лідерами в п'яти регіонах"),
          L("Writes need Kafka", "Записам потрібна Kafka"),
        ],
        "b",
        L("One primary handles the writes easily; add a cache and read replicas for reads", "Один основний вузол легко витримає записи; для читань додати кеш і репліки"),
      ),
    ]),
  ],
};
