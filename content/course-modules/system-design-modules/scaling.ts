import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const BALANCER_DATA = `
const servers = [
  { name: "a", weight: 5 },
  { name: "b", weight: 1 },
  { name: "c", weight: 1 },
];

const rr = createBalancer("round-robin", servers);
console.log("round-robin:  " + Array.from({ length: 7 }, () => rr.pick()).join(" "));

const wrr = createBalancer("weighted", servers);
console.log("weighted:     " + Array.from({ length: 7 }, () => wrr.pick()).join(" "));

const lc = createBalancer("least-connections", servers);
const log = [];
log.push(lc.pick(), lc.pick(), lc.pick());
lc.release("a");
log.push(lc.pick(), lc.pick());
lc.release("c");
log.push(lc.pick());
lc.release("b");
log.push(lc.pick());
console.log("least-conn:   " + log.join(" "));
`;

const AVAILABILITY_DATA = `
const system = {
  type: "series",
  parts: [
    { name: "dns", availability: 0.9999 },
    { name: "load balancer pair", type: "parallel", parts: [
      { name: "lb-1", availability: 0.999 },
      { name: "lb-2", availability: 0.999 },
    ] },
    { name: "app servers", type: "parallel", parts: [
      { name: "app-1", availability: 0.99 },
      { name: "app-2", availability: 0.99 },
      { name: "app-3", availability: 0.99 },
    ] },
    { name: "database", availability: 0.9995 },
  ],
};

for (const line of report(system)) console.log(line);
`;

export const scalingModule: ModuleDef = {
  slug: "sd-scaling",
  title: L("Scaling, load balancing and availability", "Масштабування, балансування та доступність"),
  slides: [
    lecture("scaling-basics", L("Vertical and horizontal scaling, stateless services", "Вертикальне й горизонтальне масштабування, сервіси без стану")),
    lecture("load-balancing", L("Load balancers: layers, algorithms and health checks", "Балансувальники навантаження: рівні, алгоритми та перевірки стану")),
    jsPractice({
      slug: "load-balancer",
      title: L("Practice: Load-balancing algorithms", "Практика: Алгоритми балансування"),
      starter: `function createBalancer(strategy, servers) {
  return {
    pick() {
      return servers[0].name;
    },
    release(name) {},
  };
}
` + BALANCER_DATA,
      solution: `function createBalancer(strategy, servers) {
  let next = 0;
  const current = servers.map(() => 0);
  const total = servers.reduce((sum, s) => sum + s.weight, 0);
  const active = new Map(servers.map((s) => [s.name, 0]));

  function pick() {
    if (strategy === "round-robin") {
      const s = servers[next];
      next = (next + 1) % servers.length;
      return s.name;
    }
    if (strategy === "weighted") {
      let best = 0;
      servers.forEach((s, i) => {
        current[i] += s.weight;
        if (current[i] > current[best]) best = i;
      });
      current[best] -= total;
      return servers[best].name;
    }
    let best = servers[0];
    for (const s of servers) if (active.get(s.name) < active.get(best.name)) best = s;
    active.set(best.name, active.get(best.name) + 1);
    return best.name;
  }

  function release(name) {
    active.set(name, Math.max(0, active.get(name) - 1));
  }

  return { pick, release };
}
` + BALANCER_DATA,
      expectedOutput: "round-robin:  a b c a b c a\nweighted:     a a b a c a a\nleast-conn:   a b c a a c b\n",
    }),
    lecture("availability", L("Availability, redundancy and failover", "Доступність, резервування та перемикання при відмові")),
    jsPractice({
      slug: "availability-math",
      title: L("Practice: Availability of a whole system", "Практика: Доступність цілої системи"),
      starter: `function report(system) {
  return ["System: " + system.parts.length + " parts"];
}
` + AVAILABILITY_DATA,
      solution: `function availability(node) {
  if (!node.type) return node.availability;
  const values = node.parts.map(availability);
  if (node.type === "series") return values.reduce((p, a) => p * a, 1);
  return 1 - values.reduce((p, a) => p * (1 - a), 1);
}

function percent(a) {
  return (a * 100).toFixed(4) + "%";
}

function report(system) {
  const lines = system.parts.map((p) => p.name + ": " + percent(availability(p)));
  const total = availability(system);
  lines.push("System: " + percent(total));
  lines.push("Downtime per year: " + Math.round((1 - total) * 365 * 24 * 60) + " min");
  const weakest = system.parts.reduce((w, p) => (availability(p) < availability(w) ? p : w));
  lines.push("Weakest link: " + weakest.name);
  return lines;
}
` + AVAILABILITY_DATA,
      expectedOutput: "dns: 99.9900%\nload balancer pair: 99.9999%\napp servers: 99.9999%\ndatabase: 99.9500%\nSystem: 99.9398%\nDowntime per year: 316 min\nWeakest link: database\n",
    }),
    lecture("scaling-the-database-tier", L("From one server to millions of users, step by step", "Від одного сервера до мільйонів користувачів крок за кроком")),
    quiz("scaling-quiz", L("Quiz: Scaling and availability", "Квіз: Масштабування та доступність"), [
      q(
        "stateless",
        L(
          "Why do horizontally scaled web servers keep sessions out of their memory?",
          "Чому горизонтально масштабовані вебсервери не тримають сесії у своїй пам'яті?",
        ),
        [
          L("So any server can handle any request", "Щоб будь-який сервер обробив будь-який запит"),
          L("Because memory is slower than a database", "Бо пам'ять повільніша за базу даних"),
          L("Because HTTP forbids sessions", "Бо HTTP забороняє сесії"),
          L("To use more network bandwidth", "Щоб використовувати більше мережевої смуги"),
        ],
        "a",
        L("So any server can handle any request and servers can be added or removed freely", "Щоб будь-який сервер міг обробити будь-який запит, а сервери можна було вільно додавати чи прибирати"),
      ),
      q(
        "l4-l7",
        L(
          "You need to route /api/* to one pool and /images/* to another. Which load balancer do you need?",
          "Треба маршрутизувати /api/* до одного пулу, а /images/* — до іншого. Який балансувальник потрібен?",
        ),
        [L("L4 (TCP)", "L4 (TCP)"), L("L7 (HTTP)", "L7 (HTTP)"), L("DNS round robin", "DNS round robin"), L("Any of them", "Будь-який")],
        "b",
      ),
      q(
        "least-conn",
        L(
          "Requests have very different durations (some take 10 ms, some 10 s). Which algorithm spreads load best?",
          "Тривалість запитів дуже різна (одні 10 мс, інші 10 с). Який алгоритм найкраще розподілить навантаження?",
        ),
        [
          L("Round robin", "Round robin"),
          L("Least connections", "Least connections"),
          L("Random", "Випадковий вибір"),
          L("IP hash", "Хеш IP-адреси"),
        ],
        "b",
        L("Least connections (or least outstanding requests)", "Least connections (найменше з'єднань або незавершених запитів)"),
      ),
      q(
        "nines",
        L("About how much downtime per month does 99.9% availability allow?", "Скільки приблизно простою на місяць допускає доступність 99,9%?"),
        [L("About 4 minutes", "Близько 4 хвилин"), L("About 43 minutes", "Близько 43 хвилин"), L("About 7 hours", "Близько 7 годин"), L("About 3 days", "Близько 3 днів")],
        "b",
      ),
      q(
        "series",
        L(
          "A request passes through three components in series, each 99.9% available. The chain's availability is about…",
          "Запит проходить через три послідовні компоненти, кожен доступний на 99,9%. Доступність ланцюжка приблизно…",
        ),
        [L("99.9%", "99,9%"), L("99.7%", "99,7%"), L("99.97%", "99,97%"), L("97%", "97%")],
        "b",
      ),
      q(
        "spof",
        L("Which of these are single points of failure? (choose all)", "Що з цього — єдині точки відмови? (оберіть усі)"),
        [
          L("One primary database without a replica", "Одна основна база даних без репліки"),
          L("Three stateless app servers behind a load balancer pair", "Три апсервери без стану за парою балансувальників"),
          L("One load balancer in front of ten servers", "Один балансувальник перед десятьма серверами"),
          L("A cron job that runs on exactly one VM", "Cron-задача, що працює рівно на одній VM"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "active-passive",
        L(
          "What is the main downside of active-passive failover compared with active-active?",
          "Який головний недолік перемикання active-passive порівняно з active-active?",
        ),
        [
          L("The standby capacity sits idle", "Резервна потужність простоює"),
          L("It can never be automated", "Його неможливо автоматизувати"),
          L("It loses all data on failover", "Він втрачає всі дані при перемиканні"),
          L("It needs more than two regions", "Він потребує більше ніж двох регіонів"),
        ],
        "a",
        L("The standby capacity sits idle and failover takes time", "Резервна потужність простоює, а перемикання займає час"),
      ),
      q(
        "vertical",
        L("When is vertical scaling a reasonable first choice?", "Коли вертикальне масштабування — розумний перший вибір?"),
        [
          L("Never: it's always wrong", "Ніколи: це завжди помилка"),
          L("When one bigger machine is enough", "Коли досить однієї більшої машини"),
          L("When you need tolerance to machine failures", "Коли потрібна стійкість до відмов машин"),
          L("When traffic grows 100× a month", "Коли трафік росте в 100 разів щомісяця"),
        ],
        "b",
        L("When the load fits comfortably on a bigger machine and simplicity matters more than unlimited growth", "Коли навантаження спокійно вміщається на більшій машині, а простота важливіша за необмежене зростання"),
      ),
    ]),
  ],
};
