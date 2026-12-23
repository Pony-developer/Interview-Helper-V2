import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const PARAM_CASES = `
const GUID = "5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6";
const data = (text) => "?data=" + encodeURIComponent(text);
const searches = [
  data("id={5F1A2B3C-0000-4D4E-8F90-A1B2C3D4E5F6}&mode=edit&title=" + encodeURIComponent("Acme & Co")),
  data("id=" + GUID + "&title=" + encodeURIComponent("<img src=x onerror=alert(document.cookie)>")),
  data("id=1 or 1=1&mode=edit"),
  data("id=" + GUID + "&mode=admin"),
  data("id=" + GUID + "&title=" + "x".repeat(150)),
  "?orgname=contoso&userlcid=1033",
  data("id=" + GUID + "&id=00000000-0000-0000-0000-000000000000"),
];

for (const search of searches) console.log(JSON.stringify(readParams(search)));
`;

export const dynamicsWebModule: ModuleDef = {
  slug: "sec-dynamics-web",
  title: L("Securing the Dynamics 365 web client", "Безпека вебклієнта Dynamics 365"),
  slides: [
    lecture("client-scripts", L("Form scripts are not a security boundary", "Скрипти форм — не межа безпеки")),
    lecture("web-resources-hardening", L("Hardening web resources, PCF controls and ribbon commands", "Захист веб-ресурсів, PCF-контролів і команд стрічки")),
    jsPractice({
      slug: "web-resource-data",
      title: L("Practice: Read the data parameter of a web resource safely", "Практика: Безпечно прочитайте параметр data веб-ресурсу"),
      starter: `function readParams(search) {
  const data = decodeURIComponent(search.split("data=")[1] ?? "");
  const p = Object.fromEntries(new URLSearchParams(data));
  return { id: p.id, mode: p.mode, heading: "<h1>" + p.title + "</h1>" };
}
` + PARAM_CASES,
      solution: `const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MODES = new Set(["view", "edit"]);
const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
const escapeHtml = (s) => s.replace(/[&<>"']/g, (ch) => ENTITIES[ch]);

function readParams(search) {
  const data = new URLSearchParams(search).get("data");
  if (data === null) return { error: "no data parameter" };
  const params = new URLSearchParams(data);
  const ids = params.getAll("id");
  if (ids.length !== 1) return { error: "id must appear once" };
  const id = ids[0].replace(/^\\{(.*)\\}$/, "$1").toLowerCase();
  if (!GUID_RE.test(id)) return { error: "bad id" };
  const mode = params.get("mode") ?? "view";
  if (!MODES.has(mode)) return { error: "bad mode" };
  const title = params.get("title") ?? "";
  if (title.length > 100) return { error: "title too long" };
  return { id, mode, heading: "<h1>" + escapeHtml(title) + "</h1>" };
}
` + PARAM_CASES,
      expectedOutput: "{\"id\":\"5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6\",\"mode\":\"edit\",\"heading\":\"<h1>Acme &amp; Co</h1>\"}\n{\"id\":\"5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6\",\"mode\":\"view\",\"heading\":\"<h1>&lt;img src=x onerror=alert(document.cookie)&gt;</h1>\"}\n{\"error\":\"bad id\"}\n{\"error\":\"bad mode\"}\n{\"error\":\"title too long\"}\n{\"error\":\"no data parameter\"}\n{\"error\":\"id must appear once\"}\n",
    }),
    quiz("dynamics-web-quiz", L("Quiz: Securing the Dynamics 365 web client", "Квіз: Безпека вебклієнта Dynamics 365"), [
      q(
        "hide-field",
        L(
          "A form script hides the Salary column with `setVisible(false)` for non-managers. Is the salary protected?",
          "Скрипт форми ховає стовпець Salary через `setVisible(false)` для всіх, крім менеджерів. Чи захищено зарплату?",
        ),
        [
          L("Yes, the column isn't on the screen", "Так, стовпця немає на екрані"),
          L("No", "Ні"),
          L("Yes, if the script is minified", "Так, якщо скрипт мініфіковано"),
          L("Yes, if the form is locked", "Так, якщо форму заблоковано"),
        ],
        "b",
        L("No: the Web API, views, Advanced Find and exports still return it; use column security", "Ні: Web API, подання, розширений пошук і експорт однаково його повертають; потрібна безпека стовпців"),
      ),
      q(
        "client-validation",
        L(
          "Where must the rule \"a discount can't exceed 15%\" be enforced?",
          "Де треба забезпечити правило «знижка не може перевищувати 15%»?",
        ),
        [
          L("In the OnChange script only", "Лише у скрипті OnChange"),
          L("In a business rule with form scope only", "Лише в бізнес-правилі з областю форми"),
          L("On the server", "На сервері"),
          L("In the ribbon command", "У команді стрічки"),
        ],
        "c",
        L("On the server: a plug-in or a business rule with table scope; the form script is only for convenience", "На сервері: у плагіні чи бізнес-правилі з областю таблиці; скрипт форми — лише для зручності"),
      ),
      q(
        "web-resource-secret",
        L("Which values may a JavaScript web resource contain? (choose all)", "Які значення може містити веб-ресурс JavaScript? (оберіть усі)"),
        [
          L("The logical names of columns", "Логічні назви стовпців"),
          L("A client secret for calling an Azure Function", "Секрет клієнта для виклику Azure Function"),
          L("The schema name of an environment variable that holds a public URL", "Назва схеми змінної середовища, що зберігає публічний URL"),
          L("An API key of a paid maps service with no restrictions", "API-ключ платного сервісу мап без обмежень"),
        ],
        ["a", "c"],
      ),
      q(
        "ribbon",
        L(
          "A ribbon button \"Approve\" is shown only to managers via an enable rule. What actually stops other users from approving?",
          "Кнопку стрічки «Схвалити» показують лише менеджерам через enable rule. Що насправді не дає іншим користувачам схвалювати?",
        ),
        [
          L("The enable rule", "Enable rule"),
          L("Nothing else is needed", "Більше нічого не потрібно"),
          L("A server-side check", "Перевірка на сервері"),
          L("Hiding the command bar", "Приховування панелі команд"),
        ],
        "c",
        L("A server-side check: the privilege of a custom API or a plug-in that validates the caller", "Перевірка на сервері: привілей custom API або плагін, що перевіряє викликача"),
      ),
      q(
        "data-param",
        L(
          "An HTML web resource writes the `data` URL parameter into the page with `innerHTML`. What is the risk?",
          "HTML веб-ресурс записує параметр URL `data` на сторінку через `innerHTML`. Який ризик?",
        ),
        [
          L("DOM-based XSS through a crafted link", "XSS на основі DOM через спеціально підготовлене посилання"),
          L("SQL injection", "SQL-ін'єкція"),
          L("None: web resources run in a sandbox", "Жодного: веб-ресурси працюють у пісочниці"),
          L("A slower page", "Повільніша сторінка"),
        ],
        "a",
      ),
    ]),
  ],
};
