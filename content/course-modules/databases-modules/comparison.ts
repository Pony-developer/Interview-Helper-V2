import type { ModuleDef } from "../types";

export const comparisonModule: ModuleDef = {
  slug: "sql-vs-nosql",
  title: { en: "SQL vs NoSQL", uk: "SQL проти NoSQL" },
  slides: [
    { kind: "lecture", slug: "sql-vs-nosql", title: { en: "SQL vs NoSQL: side by side", uk: "SQL проти NoSQL: порівняння" } },
    { kind: "lecture", slug: "choosing-a-database", title: { en: "Choosing a database", uk: "Як обрати базу даних" } },
    {
      kind: "practice",
      slug: "flexible-catalog",
      title: { en: "Practice: Flexible attributes without a second database", uk: "Практика «Гнучкі атрибути без другої бази»" },
      language: "sql",
      setup: `CREATE TABLE catalog (
    id    integer PRIMARY KEY,
    name  text NOT NULL,
    price numeric(10, 2) NOT NULL,
    attrs jsonb NOT NULL DEFAULT '{}'
);

INSERT INTO catalog (id, name, price, attrs) VALUES
    (1, 'Laptop Air',   1200.00, '{"kind": "laptop", "ram": 16, "colors": ["silver", "black"]}'),
    (2, 'Laptop Basic',  650.00, '{"kind": "laptop", "ram": 8,  "colors": ["black"]}'),
    (3, 'Laptop Pro',   2300.00, '{"kind": "laptop", "ram": 32, "colors": ["silver"]}'),
    (4, 'T-shirt',        15.00, '{"kind": "clothes", "size": "M", "colors": ["white", "black", "red"]}'),
    (5, 'Gift card',      50.00, '{"kind": "card"}');
`,
      starter: `-- 1. Laptops with at least 16 GB of memory: name, ram


-- 2. Everything that comes in black: name


-- 3. How many products each colour has: color, products

`,
      solution: `-- 1. Laptops with at least 16 GB of memory: name, ram
SELECT name, (attrs ->> 'ram')::int AS ram
FROM catalog
WHERE attrs ->> 'kind' = 'laptop' AND (attrs ->> 'ram')::int >= 16
ORDER BY ram DESC;

-- 2. Everything that comes in black: name
SELECT name
FROM catalog
WHERE attrs @> '{"colors": ["black"]}'
ORDER BY name;

-- 3. How many products each colour has: color, products
SELECT color, count(*) AS products
FROM catalog
CROSS JOIN LATERAL jsonb_array_elements_text(attrs -> 'colors') AS color
GROUP BY color
ORDER BY products DESC, color;
`,
      expectedOutput: "    name    | ram\n------------+-----\n Laptop Pro |  32\n Laptop Air |  16\n(2 rows)\n\n     name\n--------------\n Laptop Air\n Laptop Basic\n T-shirt\n(3 rows)\n\n color  | products\n--------+----------\n black  |        3\n silver |        2\n red    |        1\n white  |        1\n(4 rows)\n",
      maxScore: 5,
    },
    {
      kind: "quiz",
      slug: "sql-vs-nosql-quiz",
      title: { en: "Which database fits?", uk: "Яка база підходить?" },
      questions: [
        {
          id: "banking",
          mode: "single",
          prompt: {
            en: "A payments ledger: money moves between accounts, every transfer must be atomic, and auditors run ad-hoc reports. The best default?",
            uk: "Платіжний реєстр: гроші рухаються між рахунками, кожен переказ має бути атомарним, а аудитори запускають довільні звіти. Найкращий вибір за замовчуванням?",
          },
          options: [
            { id: "a", text: { en: "A relational database", uk: "Реляційна база" } },
            { id: "b", text: { en: "Redis as the only store", uk: "Redis як єдине сховище" } },
            { id: "c", text: { en: "A graph database", uk: "Графова база" } },
          ],
          correct: ["a"],
          note: { en: "A relational database such as PostgreSQL", uk: "Реляційна база, як-от PostgreSQL" },
        },
        {
          id: "cache",
          mode: "single",
          prompt: { en: "You need a cache for rendered pages and sessions with expiry, read millions of times per minute.", uk: "Потрібен кеш для згенерованих сторінок і сесій зі строком дії, який читають мільйони разів на хвилину." },
          options: [
            { id: "a", text: { en: "A key-value store such as Redis", uk: "Сховище ключ-значення, як-от Redis" } },
            { id: "b", text: { en: "A materialized view in PostgreSQL", uk: "Матеріалізоване представлення в PostgreSQL" } },
            { id: "c", text: { en: "A wide-column database", uk: "Широкостовпцева база" } },
          ],
          correct: ["a"],
        },
        {
          id: "catalog",
          mode: "single",
          prompt: {
            en: "A product catalog where each product type has very different attributes, read mostly as whole products. Which designs fit well?",
            uk: "Каталог товарів, де кожен тип товару має дуже різні атрибути, а читають переважно цілі товари. Які рішення добре підходять?",
          },
          options: [
            { id: "a", text: { en: "A document database or `jsonb`", uk: "Документна база або `jsonb`" } },
            { id: "b", text: { en: "Only an entity-attribute-value table", uk: "Лише таблиця сутність-атрибут-значення" } },
            { id: "c", text: { en: "Only a graph database", uk: "Лише графова база" } },
          ],
          correct: ["a"],
          note: { en: "Either a document database, or PostgreSQL with typed core columns plus `jsonb`", uk: "Або документна база, або PostgreSQL з типізованими основними стовпцями плюс `jsonb`" },
        },
        {
          id: "iot",
          mode: "single",
          prompt: {
            en: "Hundreds of thousands of sensor writes per second across several data centres, queried by sensor and time range.",
            uk: "Сотні тисяч записів від датчиків за секунду в кількох дата-центрах, запити — за датчиком і діапазоном часу.",
          },
          options: [
            { id: "a", text: { en: "A wide-column store", uk: "Wide-column сховище" } },
            { id: "b", text: { en: "A single SQLite file", uk: "Один файл SQLite" } },
            { id: "c", text: { en: "A graph database", uk: "Графова база" } },
          ],
          correct: ["a"],
          note: { en: "A wide-column store such as Cassandra/ScyllaDB (or a dedicated time-series database)", uk: "Широкостовпцеве сховище, як-от Cassandra/ScyllaDB (або спеціалізована база часових рядів)" },
        },
        {
          id: "social",
          mode: "single",
          prompt: { en: "\"People you may know\": friends of friends up to 3 hops, with mutual connections.", uk: "«Люди, яких ви можете знати»: друзі друзів до 3 кроків, зі спільними знайомими." },
          options: [
            { id: "a", text: { en: "A graph database", uk: "Графова база" } },
            { id: "b", text: { en: "A key-value store", uk: "Сховище ключ-значення" } },
            { id: "c", text: { en: "A full-text search engine", uk: "Повнотекстовий пошуковий рушій" } },
          ],
          correct: ["a"],
          note: { en: "A graph database (or recursive queries, if the graph is small)", uk: "Графова база (або рекурсивні запити, якщо граф невеликий)" },
        },
        {
          id: "myths",
          mode: "multi",
          prompt: { en: "Which statements are myths?", uk: "Які твердження є міфами?" },
          options: [
            { id: "a", text: { en: "\"NoSQL databases cannot do transactions\"", uk: "«NoSQL-бази не вміють у транзакції»" } },
            { id: "b", text: { en: "\"SQL databases cannot scale\"", uk: "«SQL-бази не масштабуються»" } },
            { id: "c", text: { en: "\"A document database still has a schema; it is enforced by the application or by validation\"", uk: "«Документна база все одно має схему; її забезпечує застосунок або валідація»" } },
          ],
          correct: ["a", "b"],
        },
        {
          id: "polyglot",
          mode: "single",
          prompt: { en: "What is polyglot persistence?", uk: "Що таке polyglot persistence?" },
          options: [
            { id: "a", text: { en: "Several databases, each for its job", uk: "Кілька баз, кожна для свого завдання" } },
            { id: "b", text: { en: "Storing text in several languages", uk: "Зберігання тексту кількома мовами" } },
            { id: "c", text: { en: "Writing every record to every database", uk: "Запис кожного запису в кожну базу" } },
          ],
          correct: ["a"],
          note: { en: "Using several databases in one system, each for the workload it fits best", uk: "Використання кількох баз в одній системі, кожна для навантаження, якому вона найкраще підходить" },
        },
        {
          id: "joins",
          mode: "single",
          prompt: {
            en: "Your MongoDB service needs `$lookup` across four collections in almost every request, plus multi-document transactions. What does it suggest?",
            uk: "Ваш сервіс на MongoDB майже в кожному запиті потребує `$lookup` по чотирьох колекціях, а ще транзакцій на кілька документів. Що це підказує?",
          },
          options: [
            { id: "a", text: { en: "The data is highly relational", uk: "Дані сильно реляційні" } },
            { id: "b", text: { en: "Add more shards", uk: "Додати більше шардів" } },
            { id: "c", text: { en: "Nothing, this is the intended use of MongoDB", uk: "Нічого, саме так MongoDB і задумано використовувати" } },
          ],
          correct: ["a"],
          note: { en: "The data is highly relational: remodel around access patterns or consider a relational database", uk: "Дані сильно реляційні: перемоделюйте під шаблони доступу або розгляньте реляційну базу" },
        },
      ],
    },
  ],
};
