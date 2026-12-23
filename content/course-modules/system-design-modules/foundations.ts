import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const CAPACITY_DATA = `
const service = {
  name: "photo-sharing",
  dailyActiveUsers: 20_000_000,
  readsPerUserPerDay: 50,
  writesPerUserPerDay: 2,
  avgObjectKB: 300,
  metadataBytes: 500,
  retentionYears: 5,
  peakFactor: 3,
  replicas: 3,
};

for (const line of estimate(service)) console.log(line);
`;

export const foundationsModule: ModuleDef = {
  slug: "sd-foundations",
  title: L("Foundations and the interview framework", "Основи та фреймворк співбесіди"),
  slides: [
    lecture("what-is-system-design", L("What system design is and how this course works", "Що таке проєктування систем і як працює цей курс")),
    lecture("interview-framework", L("A framework for any design question", "Фреймворк для будь-якого питання з проєктування")),
    lecture("requirements", L("Functional and non-functional requirements", "Функціональні та нефункціональні вимоги")),
    lecture("estimation", L("Back-of-the-envelope estimation", "Оцінки «на звороті конверта»")),
    jsPractice({
      slug: "capacity-estimate",
      title: L("Practice: A capacity estimate", "Практика: Оцінка потужностей"),
      starter: `function estimate(s) {
  return ["Service: " + s.name];
}
` + CAPACITY_DATA,
      solution: `const SECONDS_PER_DAY = 86_400;

function human(bytes) {
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  let i = 0;
  while (bytes >= 1000 && i < units.length - 1) {
    bytes /= 1000;
    i++;
  }
  return bytes.toFixed(1) + " " + units[i];
}

function estimate(s) {
  const reads = s.dailyActiveUsers * s.readsPerUserPerDay;
  const writes = s.dailyActiveUsers * s.writesPerUserPerDay;
  const readQps = Math.ceil(reads / SECONDS_PER_DAY);
  const writeQps = Math.ceil(writes / SECONDS_PER_DAY);
  const perWrite = s.avgObjectKB * 1000 + s.metadataBytes;
  const daily = writes * perWrite;
  const total = daily * 365 * s.retentionYears * s.replicas;
  const egress = readQps * s.peakFactor * s.avgObjectKB * 1000;
  return [
    "Service: " + s.name,
    "Read QPS: " + readQps + " avg, " + readQps * s.peakFactor + " peak",
    "Write QPS: " + writeQps + " avg, " + writeQps * s.peakFactor + " peak",
    "Read/write ratio: " + Math.round(reads / writes) + ":1",
    "New data per day: " + human(daily),
    "Storage for " + s.retentionYears + " years x" + s.replicas + ": " + human(total),
    "Peak egress: " + human(egress) + "/s",
  ];
}
` + CAPACITY_DATA,
      expectedOutput: "Service: photo-sharing\nRead QPS: 11575 avg, 34725 peak\nWrite QPS: 463 avg, 1389 peak\nRead/write ratio: 25:1\nNew data per day: 12.0 TB\nStorage for 5 years x3: 65.8 PB\nPeak egress: 10.4 GB/s\n",
    }),
    quiz("foundations-quiz", L("Quiz: Foundations", "Квіз: Основи"), [
      q(
        "first-step",
        L(
          "The interviewer says: \"Design a URL shortener.\" What should you do first?",
          "Інтерв'юер каже: «Спроєктуйте сервіс скорочення посилань». Що варто зробити спочатку?",
        ),
        [
          L("Draw the microservices and the Kafka topics", "Намалювати мікросервіси та топіки Kafka"),
          L("Ask about the scope and the scale", "Спитати про обсяг і масштаб"),
          L("Choose the database", "Обрати базу даних"),
          L("Write the code of the hashing function", "Написати код функції хешування"),
        ],
        "b",
        L("Ask about the scope, the users, the scale and the most important features", "Розпитати про обсяг задачі, користувачів, масштаб і найважливіші функції"),
      ),
      q(
        "nfr",
        L("Which of these are non-functional requirements? (choose all)", "Що з цього — нефункціональні вимоги? (оберіть усі)"),
        [
          L("99.95% of requests succeed every month", "99,95% запитів щомісяця виконуються успішно"),
          L("A user can upload a profile photo", "Користувач може завантажити фото профілю"),
          L("p99 latency of the feed is under 300 ms", "p99 затримки стрічки — менше ніж 300 мс"),
          L("Data of EU users stays in the EU", "Дані користувачів з ЄС залишаються в ЄС"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "qps",
        L(
          "10 million daily users each make 10 requests a day. Roughly what is the average QPS?",
          "10 мільйонів щоденних користувачів роблять по 10 запитів на день. Яка приблизно середня кількість запитів за секунду (QPS)?",
        ),
        [L("About 120", "Близько 120"), L("About 1,200", "Близько 1 200"), L("About 12,000", "Близько 12 000"), L("About 120,000", "Близько 120 000")],
        "b",
      ),
      q(
        "latency",
        L("Which operation is the slowest?", "Яка операція найповільніша?"),
        [
          L("Reading 1 MB sequentially from memory", "Послідовне читання 1 МБ з пам'яті"),
          L("A round trip inside one datacentre", "Запит і відповідь у межах одного дата-центру"),
          L("A random read from an SSD", "Випадкове читання з SSD"),
          L("A round trip between Europe and the US west coast", "Запит і відповідь між Європою та західним узбережжям США"),
        ],
        "d",
      ),
      q(
        "read-heavy",
        L(
          "A service has a 100:1 read/write ratio. What does it suggest first?",
          "У сервісу співвідношення читань і записів 100:1. Що це підказує насамперед?",
        ),
        [
          L("Caching and read replicas pay off", "Кешування та репліки для читання себе виправдають"),
          L("You need a multi-leader database", "Потрібна база даних з кількома лідерами"),
          L("Writes must be batched in a queue", "Записи треба збирати в пакети через чергу"),
          L("The service can't be scaled horizontally", "Сервіс неможливо масштабувати горизонтально"),
        ],
        "a",
      ),
      q(
        "tradeoffs",
        L(
          "What do interviewers value most in a design discussion?",
          "Що інтерв'юери найбільше цінують в обговоренні дизайну?",
        ),
        [
          L("Naming as many technologies as possible", "Назвати якомога більше технологій"),
          L("A single \"correct\" architecture", "Єдину «правильну» архітектуру"),
          L("Reasoned trade-offs", "Обґрунтовані компроміси"),
          L("A design that never needs to change", "Дизайн, який ніколи не доведеться змінювати"),
        ],
        "c",
        L("Clear reasoning about trade-offs tied to the requirements", "Чітке обґрунтування компромісів, прив'язане до вимог"),
      ),
      q(
        "storage",
        L(
          "1 million new 2 MB files a day, kept for 3 years with 3 replicas. About how much raw storage is that?",
          "1 мільйон нових файлів по 2 МБ на день, зберігаються 3 роки у 3 копіях. Скільки це приблизно сирого сховища?",
        ),
        [L("About 6.6 TB", "Близько 6,6 ТБ"), L("About 660 TB", "Близько 660 ТБ"), L("About 6.6 PB", "Близько 6,6 ПБ"), L("About 66 PB", "Близько 66 ПБ")],
        "c",
      ),
    ]),
  ],
};
