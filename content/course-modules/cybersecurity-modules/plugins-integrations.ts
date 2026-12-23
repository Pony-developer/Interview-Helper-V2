import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const WEBHOOK_CASES = `
const SECRET = "wh-7f3e9c2a5b8d";
const ACCOUNT = "5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6";
const now = Date.parse("2026-03-02T10:00:00Z");
const options = { secret: SECRET, now, seen: new Set() };

const event = (changes) => ({
  MessageName: "Update",
  PrimaryEntityName: "account",
  PrimaryEntityId: ACCOUNT,
  CorrelationId: "c-1",
  OperationCreatedOn: "2026-03-02T09:59:30Z",
  Depth: 1,
  ...changes,
});
const signed = (body) => ({ headers: { "x-contoso-key": SECRET }, body });

const requests = [
  signed(event({})),
  signed(event({})),
  { headers: {}, body: event({ CorrelationId: "c-2" }) },
  { headers: { "x-contoso-key": "wh-7f3e9c2a5b8e" }, body: event({ CorrelationId: "c-3" }) },
  { headers: { "X-Contoso-Key": SECRET }, body: event({ CorrelationId: "c-4", MessageName: "Create" }) },
  signed(event({ CorrelationId: "c-5", OperationCreatedOn: "2026-03-02T09:40:00Z" })),
  signed(event({ CorrelationId: "c-6", OperationCreatedOn: "2026-03-02T10:03:00Z" })),
  signed(event({ CorrelationId: "c-7", PrimaryEntityName: "systemuser" })),
  signed(event({ CorrelationId: "c-8", MessageName: "Delete" })),
  signed(event({ CorrelationId: "c-9", Depth: 3 })),
  signed(event({ CorrelationId: "c-10", OperationCreatedOn: "yesterday" })),
];

for (const request of requests) console.log(handle(request, options));
`;

export const pluginsIntegrationsModule: ModuleDef = {
  slug: "sec-plugins-integrations",
  title: L("Secure plug-ins, custom APIs and integrations", "Безпечні плагіни, custom API та інтеграції"),
  slides: [
    lecture("plugin-security", L("Plug-ins and custom APIs: whose rights does the code use?", "Плагіни й custom API: чиїми правами користується код?")),
    lecture("integration-security", L("Webhooks, Service Bus, Azure Functions and outbound calls", "Вебхуки, Service Bus, Azure Functions і вихідні виклики")),
    jsPractice({
      slug: "webhook-guard",
      title: L("Practice: Guard a Dataverse webhook receiver", "Практика: Захистіть отримувача вебхуків Dataverse"),
      starter: `function handle(request, options) {
  const body = request.body;
  return "202 queued " + body.MessageName + " " + body.PrimaryEntityName + " " + body.PrimaryEntityId;
}
` + WEBHOOK_CASES,
      solution: `const ALLOWED = { account: ["Create", "Update"], contact: ["Create", "Update"] };

function header(headers, name) {
  const key = Object.keys(headers).find((k) => k.toLowerCase() === name);
  return key === undefined ? undefined : headers[key];
}

function safeEqual(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function handle(request, { secret, now, seen }) {
  const key = header(request.headers, "x-contoso-key");
  if (key === undefined) return "401 missing key";
  if (!safeEqual(key, secret)) return "401 wrong key";

  const body = request.body;
  const age = now - Date.parse(body.OperationCreatedOn);
  if (Number.isNaN(age) || age > 5 * 60_000 || age < -60_000) return "400 stale event";

  if (!(ALLOWED[body.PrimaryEntityName] ?? []).includes(body.MessageName)) {
    return "400 unexpected message " + body.MessageName + " " + body.PrimaryEntityName;
  }
  if (body.Depth > 2) return "200 ignored: depth " + body.Depth;

  const id = body.CorrelationId + "|" + body.PrimaryEntityId + "|" + body.MessageName;
  if (seen.has(id)) return "200 duplicate ignored";
  seen.add(id);
  return "202 queued " + body.MessageName + " " + body.PrimaryEntityName + " " + body.PrimaryEntityId;
}
` + WEBHOOK_CASES,
      expectedOutput: "202 queued Update account 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6\n200 duplicate ignored\n401 missing key\n401 wrong key\n202 queued Create account 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6\n400 stale event\n400 stale event\n400 unexpected message Update systemuser\n400 unexpected message Delete account\n200 ignored: depth 3\n400 stale event\n",
    }),
    quiz("plugins-integrations-quiz", L("Quiz: Secure plug-ins and integrations", "Квіз: Безпечні плагіни та інтеграції"), [
      q(
        "null-user",
        L(
          "A plug-in calls `factory.CreateOrganizationService(null)`. Whose rights does that service have?",
          "Плагін викликає `factory.CreateOrganizationService(null)`. Чиї права має цей сервіс?",
        ),
        [
          L("The initiating user's", "Користувача, що ініціював дію"),
          L("The SYSTEM user's", "Користувача SYSTEM"),
          L("Nobody's: calls fail", "Нічиї: виклики падають"),
          L("The plug-in owner's", "Власника плагіна"),
        ],
        "b",
        L("The SYSTEM user's: it bypasses the caller's security", "Користувача SYSTEM: він обходить безпеку викликача"),
      ),
      q(
        "custom-api",
        L(
          "How do you make sure only managers can call a custom API \"contoso_ApproveDiscount\"?",
          "Як зробити, щоб custom API «contoso_ApproveDiscount» могли викликати лише менеджери?",
        ),
        [
          L("Set IsPrivate to true", "Встановити IsPrivate у true"),
          L("Hide the ribbon button", "Сховати кнопку стрічки"),
          L("Set ExecutePrivilegeName", "Задати ExecutePrivilegeName"),
          L("Register it as a synchronous step", "Зареєструвати як синхронний крок"),
        ],
        "c",
        L("Set ExecutePrivilegeName to a privilege only managers' roles have", "Задати ExecutePrivilegeName привілей, який є лише в ролях менеджерів"),
      ),
      q(
        "initiating",
        L(
          "Which property tells a plug-in which user actually started the operation, even when the step runs in another user's context?",
          "Яка властивість каже плагіну, який користувач насправді запустив операцію, навіть коли крок працює в контексті іншого користувача?",
        ),
        [L("UserId", "UserId"), L("InitiatingUserId", "InitiatingUserId"), L("BusinessUnitId", "BusinessUnitId"), L("OrganizationId", "OrganizationId")],
        "b",
      ),
      q(
        "ssrf",
        L(
          "A plug-in downloads a logo from the URL stored in the account's `websiteurl` column. What is the risk?",
          "Плагін завантажує логотип з URL, збереженого в стовпці `websiteurl` акаунта. Який ризик?",
        ),
        [
          L("Server-side request forgery", "Підробка запитів на боці сервера"),
          L("XSS in the form", "XSS на формі"),
          L("None: plug-ins can't make HTTP calls", "Жодного: плагіни не можуть робити HTTP-викликів"),
          L("Only a performance risk", "Лише ризик продуктивності"),
        ],
        "a",
        L("Server-side request forgery: users choose where the server sends requests", "Підробка запитів на боці сервера: користувачі обирають, куди сервер надсилає запити"),
      ),
      q(
        "webhook-auth",
        L("Which practices protect an Azure Function that receives Dataverse webhooks? (choose all)", "Які практики захищають Azure Function, що отримує вебхуки Dataverse? (оберіть усі)"),
        [
          L("Require a secret header or key, kept in Key Vault and compared in constant time", "Вимагати секретний заголовок чи ключ, що зберігається в Key Vault і порівнюється за сталий час"),
          L("Reject old events and ignore duplicates", "Відкидати старі події й ігнорувати дублікати"),
          L("Allow anonymous calls, because only Dataverse knows the URL", "Дозволити анонімні виклики, бо URL знає лише Dataverse"),
          L("Accept only the messages and tables it was built for", "Приймати лише ті повідомлення й таблиці, для яких її створено"),
        ],
        ["a", "b", "d"],
      ),
    ]),
  ],
};
