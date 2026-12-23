import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const LEDGER_DATA = `
const ledger = createLedger(new Set(["bank"]));
const requests = [
  ["dep-1", [["bank", -10000], ["alice", 10000]]],
  ["pay-1", [["alice", -2500], ["merchant", 2425], ["fees", 75]]],
  ["pay-1", [["alice", -2500], ["merchant", 2425], ["fees", 75]]],
  ["pay-1", [["alice", -9999], ["merchant", 9999]]],
  ["pay-2", [["alice", -8000], ["merchant", 8000]]],
  ["bad-1", [["alice", -100], ["merchant", 90]]],
  ["ref-1", [["merchant", -2425], ["fees", -75], ["alice", 2500]]],
  ["pay-3", [["alice", -1000], ["merchant", 970], ["fees", 30]]],
  ["wd-1", [["alice", -4000], ["bank", 4000]]],
];
for (const [key, lines] of requests) console.log(ledger.post(key, lines));
console.log("balances: " + ledger.balances());
console.log("trial balance: " + ledger.trialBalance());
console.log("journal lines: " + ledger.lineCount());
`;

const SEATS_DATA = `
const venue = createVenue(["A1", "A2", "A3", "B1", "B2"]);
console.log(venue.hold("ann", ["A1", "A2"], 0, 300));
console.log(venue.hold("bob", ["A2", "A3"], 10, 300));
console.log(venue.hold("bob", ["A3"], 20, 300));
console.log(venue.confirm("h1", 100));
console.log(venue.confirm("h2", 400));
console.log(venue.hold("cid", ["A3", "B1"], 401, 300));
console.log(venue.hold("dan", ["A1"], 402, 300));
console.log(venue.confirm("h1", 410));
console.log(venue.confirm("h9", 410));
console.log("available at 500: " + venue.available(500).join(" "));
console.log("available at 800: " + venue.available(800).join(" "));
`;

export const casesTransactionsModule: ModuleDef = {
  slug: "sd-cases-transactions",
  title: L("Case studies: money, bookings, files and jobs", "Кейси: гроші, бронювання, файли та задачі"),
  slides: [
    lecture("design-payments", L("Design a payment system", "Спроєктуйте платіжну систему")),
    jsPractice({
      slug: "double-entry-ledger",
      title: L("Practice: An idempotent double-entry ledger", "Практика: Ідемпотентний реєстр подвійного запису"),
      starter: `function createLedger(external) {
  const balances = {};
  return {
    post(key, lines) {
      for (const [account, amount] of lines) balances[account] = (balances[account] || 0) + amount;
      return "ok " + key;
    },
    balances: () => JSON.stringify(balances),
    trialBalance: () => "?",
    lineCount: () => 0,
  };
}
` + LEDGER_DATA,
      solution: `function createLedger(external) {
  const journal = []; // { key, account, amount }
  const seen = new Map(); // idempotency key -> payload

  function balance(account) {
    return journal.filter((l) => l.account === account).reduce((s, l) => s + l.amount, 0);
  }

  const money = (cents) => (cents < 0 ? "-" : "") + (Math.abs(cents) / 100).toFixed(2);

  function post(key, lines) {
    const payload = JSON.stringify(lines);
    if (seen.has(key)) {
      return seen.get(key) === payload ? "duplicate " + key : "conflict " + key + ": different payload for the same key";
    }
    const sum = lines.reduce((s, [, amount]) => s + amount, 0);
    if (sum !== 0) return "rejected " + key + ": entry doesn't balance (" + sum + ")";
    for (const [account, amount] of lines) {
      if (!external.has(account) && balance(account) + amount < 0) return "rejected " + key + ": insufficient funds in " + account;
    }
    for (const [account, amount] of lines) journal.push({ key, account, amount });
    seen.set(key, payload);
    return "ok " + key;
  }

  return {
    post,
    balances() {
      const accounts = [...new Set(journal.map((l) => l.account))].sort();
      return accounts.map((a) => a + "=" + money(balance(a))).join(" ");
    },
    trialBalance: () => money(journal.reduce((s, l) => s + l.amount, 0)),
    lineCount: () => journal.length,
  };
}
` + LEDGER_DATA,
      expectedOutput: "ok dep-1\nok pay-1\nduplicate pay-1\nconflict pay-1: different payload for the same key\nrejected pay-2: insufficient funds in alice\nrejected bad-1: entry doesn't balance (-10)\nok ref-1\nok pay-3\nok wd-1\nbalances: alice=50.00 bank=-60.00 fees=0.30 merchant=9.70\ntrial balance: 0.00\njournal lines: 13\n",
    }),
    lecture("design-ticket-booking", L("Design a ticket booking system", "Спроєктуйте систему бронювання квитків")),
    jsPractice({
      slug: "seat-holds",
      title: L("Practice: Seat holds with expiry", "Практика: Утримання місць із терміном дії"),
      starter: `function createVenue(seats) {
  const booked = new Set();
  return {
    hold(user, wanted, now, ttl) {
      for (const s of wanted) booked.add(s);
      return "hold for " + user;
    },
    confirm(holdId, now) {
      return "booked";
    },
    available: (now) => seats.filter((s) => !booked.has(s)),
  };
}
` + SEATS_DATA,
      solution: `function createVenue(seats) {
  const booked = new Map(); // seat -> user
  const holds = new Map(); // holdId -> { user, seats, expiresAt, confirmed }
  let nextId = 1;

  function heldBy(seat, now) {
    for (const h of holds.values()) {
      if (!h.confirmed && h.expiresAt > now && h.seats.includes(seat)) return h;
    }
    return null;
  }

  function free(seat, now) {
    return !booked.has(seat) && !heldBy(seat, now);
  }

  function hold(user, wanted, now, ttl) {
    const blocked = wanted.find((s) => !free(s, now));
    if (blocked) return "rejected " + user + ": " + blocked + " not available";
    const id = "h" + nextId++;
    holds.set(id, { user, seats: wanted, expiresAt: now + ttl, confirmed: false });
    return id + ": " + wanted.join(",") + " held for " + user + " until " + (now + ttl);
  }

  function confirm(id, now) {
    const h = holds.get(id);
    if (!h) return id + ": unknown hold";
    if (h.confirmed) return id + ": already confirmed";
    if (h.expiresAt <= now) return id + ": expired";
    h.confirmed = true;
    for (const s of h.seats) booked.set(s, h.user);
    return id + ": booked " + h.seats.join(",") + " for " + h.user;
  }

  return { hold, confirm, available: (now) => seats.filter((s) => free(s, now)) };
}
` + SEATS_DATA,
      expectedOutput: "h1: A1,A2 held for ann until 300\nrejected bob: A2 not available\nh2: A3 held for bob until 320\nh1: booked A1,A2 for ann\nh2: expired\nh3: A3,B1 held for cid until 701\nrejected dan: A1 not available\nh1: already confirmed\nh9: unknown hold\navailable at 500: B2\navailable at 800: A3 B1 B2\n",
    }),
    lecture("design-file-sync", L("Design a file storage and sync service", "Спроєктуйте сервіс зберігання й синхронізації файлів")),
    lecture("design-job-scheduler", L("Design a distributed job scheduler", "Спроєктуйте розподілений планувальник задач")),
    quiz("cases-transactions-quiz", L("Quiz: Money, bookings, files and jobs", "Квіз: Гроші, бронювання, файли та задачі"), [
      q(
        "double-entry",
        L("What is the core rule of a double-entry ledger?", "Яке головне правило реєстру подвійного запису?"),
        [
          L("Every entry is written to two databases", "Кожен запис пишеться у дві бази"),
          L("Debits and credits sum to zero", "Дебети й кредити в сумі дають нуль"),
          L("Balances are updated twice for safety", "Баланси оновлюються двічі для надійності"),
          L("Every payment needs two approvals", "Кожен платіж потребує двох затверджень"),
        ],
        "b",
        L("Every transaction's debits and credits sum to zero, so money is never created or lost", "Дебети й кредити кожної транзакції в сумі дають нуль, тож гроші ніколи не з'являються й не зникають"),
      ),
      q(
        "psp-timeout",
        L(
          "The call to the payment provider times out. What should the payment service do?",
          "Виклик платіжного провайдера завершився тайм-аутом. Що має зробити платіжний сервіс?",
        ),
        [
          L("Mark the payment failed and charge again with a new request", "Позначити платіж невдалим і списати ще раз новим запитом"),
          L("Retry with the same idempotency key", "Повторити з тим самим ключем ідемпотентності"),
          L("Mark it succeeded", "Позначити успішним"),
          L("Ask the user to pay again", "Попросити користувача заплатити ще раз"),
        ],
        "b",
        L("Keep it pending, retry with the same idempotency key or query the provider's status, and reconcile later", "Лишити його в очікуванні, повторити з тим самим ключем ідемпотентності чи запитати статус у провайдера й пізніше звірити"),
      ),
      q(
        "money-type",
        L("How should amounts of money be stored?", "Як треба зберігати грошові суми?"),
        [
          L("As floating-point numbers", "Як числа з рухомою комою"),
          L("As integers in minor units", "Як цілі числа в дрібних одиницях"),
          L("As strings with a currency symbol", "Як рядки із символом валюти"),
          L("In JSON without a type", "У JSON без типу"),
        ],
        "b",
        L("As integers in minor units (cents) or exact decimals, with the currency", "Як цілі числа в дрібних одиницях (центах) або точні десяткові, разом із валютою"),
      ),
      q(
        "seat-race",
        L("Two users click \"book\" on the last seat at the same moment. What guarantees only one succeeds?", "Двоє користувачів одночасно тиснуть «забронювати» на останньому місці. Що гарантує, що вдасться лише одному?"),
        [
          L("Checking availability in the app before inserting", "Перевірка наявності в застосунку перед вставкою"),
          L("An atomic conditional update in the database", "Атомарне умовне оновлення в базі"),
          L("A cache of available seats", "Кеш вільних місць"),
          L("A faster server", "Швидший сервер"),
        ],
        "b",
        L("An atomic conditional update or a unique constraint on (event, seat) in the database", "Атомарне умовне оновлення чи обмеження унікальності на (подія, місце) в базі"),
      ),
      q(
        "virtual-queue",
        L("Why do big ticket sales use a virtual waiting room?", "Навіщо великі продажі квитків використовують віртуальну залу очікування?"),
        [
          L("To admit users at a safe rate", "Щоб впускати в безпечному темпі"),
          L("To sell more tickets than seats", "Щоб продати більше квитків, ніж місць"),
          L("To store tickets", "Щоб зберігати квитки"),
          L("To replace the CDN", "Щоб замінити CDN"),
        ],
        "a",
        L("To admit users at a rate the booking system can handle and keep the sale fair", "Щоб пропускати користувачів із темпом, який витримує система бронювання, і зробити продаж чесним"),
      ),
      q(
        "chunking",
        L("Why does a file sync service split files into content-addressed chunks? (choose all)", "Навіщо сервіс синхронізації файлів ділить файли на фрагменти з адресацією за вмістом? (оберіть усі)"),
        [
          L("Only changed chunks are uploaded after an edit", "Після редагування завантажуються лише змінені фрагменти"),
          L("Identical chunks are stored once (deduplication)", "Однакові фрагменти зберігаються один раз (дедуплікація)"),
          L("Uploads can resume chunk by chunk", "Завантаження можна продовжувати фрагмент за фрагментом"),
          L("It removes the need for metadata", "Це прибирає потребу в метаданих"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "scheduler-dup",
        L(
          "Several scheduler instances run for availability. How do you stop a job from firing twice?",
          "Для доступності працює кілька екземплярів планувальника. Як не дати задачі запуститися двічі?",
        ),
        [
          L("Run only one instance and hope it never dies", "Запустити лише один екземпляр і сподіватися, що він не впаде"),
          L("Claim each due run atomically", "Атомарно захоплювати кожен запуск"),
          L("Use a longer cron interval", "Використати довший інтервал cron"),
          L("Disable retries", "Вимкнути повтори"),
        ],
        "b",
        L("Claim each due run atomically (conditional update / lease per partition) and make jobs idempotent", "Атомарно захоплювати кожен запуск (умовне оновлення / оренда партиції) і робити задачі ідемпотентними"),
      ),
    ]),
  ],
};
