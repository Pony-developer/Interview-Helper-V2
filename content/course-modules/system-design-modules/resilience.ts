import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const LIMITER_DATA = `
const times = [0, 0, 0, 0, 0, 0, 0.5, 1.5, 2, 2.2, 9.9, 10, 10.1, 10.2, 10.3, 10.4, 12, 20];

for (const [name, limiter] of [
  ["token-bucket  ", createTokenBucket(5, 1)],
  ["sliding-window", createSlidingWindow(5, 10)],
]) {
  const marks = times.map((t) => (limiter.allow(t) ? "+" : "-")).join("");
  console.log(name + " " + marks + " allowed " + (marks.split("+").length - 1));
}
`;

const BREAKER_DATA = `
const calls = [
  [0, true], [1, false], [2, false], [3, false], [4, true], [6, true],
  [8.5, false], [9, true], [14, true], [15, false], [16, true],
  [17, false], [18, false], [19, false], [20, true],
];

const breaker = createBreaker({ failureThreshold: 3, resetTimeout: 5 });
for (const [t, succeeds] of calls) {
  const before = breaker.state(t);
  const result = breaker.call(t, () => succeeds);
  console.log("t=" + t + " " + before + ": " + result);
}
`;

export const resilienceModule: ModuleDef = {
  slug: "sd-resilience",
  title: L("Resilience and traffic control", "Стійкість і керування трафіком"),
  slides: [
    lecture("timeouts-retries", L("Timeouts, retries, backoff and bulkheads", "Тайм-аути, повтори, затримки та перегородки")),
    lecture("circuit-breakers-degradation", L("Circuit breakers, load shedding and graceful degradation", "Автоматичні вимикачі, скидання навантаження та плавна деградація")),
    jsPractice({
      slug: "circuit-breaker",
      title: L("Practice: A circuit breaker", "Практика: Автоматичний вимикач"),
      starter: `function createBreaker({ failureThreshold, resetTimeout }) {
  return {
    state(now) {
      return "closed";
    },
    call(now, fn) {
      return fn() ? "success" : "failure";
    },
  };
}
` + BREAKER_DATA,
      solution: `function createBreaker({ failureThreshold, resetTimeout }) {
  let state = "closed";
  let failures = 0;
  let openedAt = 0;

  function current(now) {
    if (state === "open" && now - openedAt >= resetTimeout) state = "half-open";
    return state;
  }

  function call(now, fn) {
    const s = current(now);
    if (s === "open") return "rejected";
    const ok = fn();
    if (s === "half-open") {
      if (ok) {
        state = "closed";
        failures = 0;
        return "trial success, circuit closed";
      }
      state = "open";
      openedAt = now;
      return "trial failure, circuit reopened";
    }
    if (ok) {
      failures = 0;
      return "success";
    }
    failures++;
    if (failures >= failureThreshold) {
      state = "open";
      openedAt = now;
      return "failure, circuit opened";
    }
    return "failure";
  }

  return { state: current, call };
}
` + BREAKER_DATA,
      expectedOutput: "t=0 closed: success\nt=1 closed: failure\nt=2 closed: failure\nt=3 closed: failure, circuit opened\nt=4 open: rejected\nt=6 open: rejected\nt=8.5 half-open: trial failure, circuit reopened\nt=9 open: rejected\nt=14 half-open: trial success, circuit closed\nt=15 closed: failure\nt=16 closed: success\nt=17 closed: failure\nt=18 closed: failure\nt=19 closed: failure, circuit opened\nt=20 open: rejected\n",
    }),
    lecture("rate-limiting", L("Rate limiting: algorithms and distributed limiters", "Обмеження частоти: алгоритми та розподілені лімітери")),
    jsPractice({
      slug: "rate-limiters",
      title: L("Practice: Token bucket and sliding window", "Практика: Token bucket і ковзне вікно"),
      starter: `function createTokenBucket(capacity, refillPerSecond) {
  return { allow: (t) => true };
}

function createSlidingWindow(limit, windowSeconds) {
  return { allow: (t) => true };
}
` + LIMITER_DATA,
      solution: `function createTokenBucket(capacity, refillPerSecond) {
  let tokens = capacity;
  let last = 0;
  return {
    allow(t) {
      tokens = Math.min(capacity, tokens + (t - last) * refillPerSecond);
      last = t;
      if (tokens >= 1) {
        tokens -= 1;
        return true;
      }
      return false;
    },
  };
}

function createSlidingWindow(limit, windowSeconds) {
  const log = [];
  return {
    allow(t) {
      while (log.length && log[0] <= t - windowSeconds) log.shift();
      if (log.length < limit) {
        log.push(t);
        return true;
      }
      return false;
    },
  };
}
` + LIMITER_DATA,
      expectedOutput: "token-bucket   +++++--++-+++++-++ allowed 14\nsliding-window +++++------+++++-+ allowed 11\n",
    }),
    quiz("resilience-quiz", L("Quiz: Resilience", "Квіз: Стійкість"), [
      q(
        "jitter",
        L(
          "Why add random jitter to exponential backoff?",
          "Навіщо додавати випадковий розкид до експоненційної затримки?",
        ),
        [
          L("To make retries faster", "Щоб повтори були швидшими"),
          L("To avoid synchronised waves", "Щоб уникнути синхронних хвиль"),
          L("To encrypt requests", "Щоб шифрувати запити"),
          L("Jitter is required by HTTP", "Розкид вимагає HTTP"),
        ],
        "b",
        L("So clients that failed together don't retry in synchronised waves", "Щоб клієнти, що впали разом, не повторювали синхронними хвилями"),
      ),
      q(
        "retry-safe",
        L("Which requests are safe to retry automatically? (choose all)", "Які запити безпечно автоматично повторювати? (оберіть усі)"),
        [
          L("GET /products/42", "GET /products/42"),
          L("POST /payments with an Idempotency-Key", "POST /payments з Idempotency-Key"),
          L("POST /payments without any idempotency protection", "POST /payments без жодного захисту ідемпотентності"),
          L("PUT /users/42/email", "PUT /users/42/email"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "timeout",
        L(
          "Service A (timeout 2 s) calls B, which calls C with a 5 s timeout. What is wrong?",
          "Сервіс A (тайм-аут 2 с) викликає B, а той викликає C з тайм-аутом 5 с. Що не так?",
        ),
        [
          L("Nothing", "Нічого"),
          L("B keeps working after A gave up", "B працює після того, як A здався"),
          L("Timeouts should never be used", "Тайм-аути взагалі не варто використовувати"),
          L("C should have no timeout", "У C не має бути тайм-ауту"),
        ],
        "b",
        L("B keeps working (and holding resources) for up to 5 s after A has already given up; deadlines should shrink downstream", "B продовжує працювати (і тримати ресурси) до 5 с після того, як A вже здався; дедлайни мають зменшуватися вниз за ланцюжком"),
      ),
      q(
        "breaker",
        L("What does a circuit breaker do in the open state?", "Що робить автоматичний вимикач у відкритому стані?"),
        [
          L("Sends every request to the failing dependency", "Надсилає кожен запит до залежності, що відмовляє"),
          L("Fails fast", "Швидко відмовляє"),
          L("Restarts the dependency", "Перезапускає залежність"),
          L("Queues requests forever", "Вічно ставить запити в чергу"),
        ],
        "b",
        L("Fails fast (or uses a fallback) without calling the dependency, until a timeout allows a trial request", "Швидко відмовляє (чи використовує запасний варіант), не викликаючи залежність, доки тайм-аут не дозволить пробний запит"),
      ),
      q(
        "bulkhead",
        L("What is the bulkhead pattern?", "Що таке шаблон перегородок (bulkhead)?"),
        [
          L("Separate pools per dependency", "Окремі пули для залежностей"),
          L("A firewall rule", "Правило файрвола"),
          L("Retrying in bulk", "Пакетні повтори"),
          L("A type of database index", "Тип індексу бази даних"),
        ],
        "a",
        L("Separate resource pools per dependency or workload, so one slow dependency can't exhaust everything", "Окремі пули ресурсів для кожної залежності чи навантаження, щоб одна повільна залежність не могла вичерпати все"),
      ),
      q(
        "token-bucket",
        L("Which statement about the token bucket algorithm is true?", "Яке твердження про алгоритм token bucket правдиве?"),
        [
          L("It allows bursts up to its capacity", "Дозволяє сплески до своєї ємності"),
          L("It never allows bursts", "Він ніколи не дозволяє сплесків"),
          L("It needs to store every request timestamp", "Йому треба зберігати мітку часу кожного запиту"),
          L("It allows double the limit at window boundaries", "Він дозволяє подвійний ліміт на межах вікон"),
        ],
        "a",
        L("It allows bursts up to the bucket capacity while enforcing an average rate", "Він дозволяє сплески до місткості відра й водночас тримає середню частоту"),
      ),
      q(
        "fixed-window",
        L("What is the known weakness of a fixed-window counter?", "Яка відома слабкість лічильника з фіксованим вікном?"),
        [
          L("It uses too much memory", "Він використовує забагато пам'яті"),
          L("Double bursts at the window boundary", "Подвійний сплеск на межі вікон"),
          L("It can't be implemented in Redis", "Його неможливо реалізувати в Redis"),
          L("It blocks all clients when one exceeds the limit", "Він блокує всіх клієнтів, коли один перевищує ліміт"),
        ],
        "b",
        L("A client can send up to twice the limit around a window boundary", "Клієнт може надіслати до подвійного ліміту навколо межі вікна"),
      ),
      q(
        "shedding",
        L(
          "The service is overloaded and latency explodes. What is load shedding?",
          "Сервіс перевантажений, і затримка вибухає. Що таке скидання навантаження (load shedding)?",
        ),
        [
          L("Rejecting some requests early", "Рано відхиляти частину запитів"),
          L("Deleting old data", "Видалення старих даних"),
          L("Adding more retries", "Додавання повторів"),
          L("Moving the load to the database", "Перенесення навантаження на базу"),
        ],
        "a",
        L("Rejecting some requests early (e.g. low priority) so the rest are served within their deadlines", "Рано відхиляти частину запитів (наприклад, низькопріоритетні), щоб решту обслужити вчасно"),
      ),
    ]),
  ],
};
