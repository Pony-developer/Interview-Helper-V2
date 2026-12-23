import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const ODATA_CASES = `
const cases = [
  [{ field: "name", op: "eq", value: "O'Brien & Sons" }],
  [{ field: "name", op: "startswith", value: "Contoso" }, { field: "statecode", op: "eq", value: 0 }],
  [{ field: "name", op: "eq", value: "x' or name ne 'y" }],
  [{ field: "revenue", op: "gt", value: "0 or 1 eq 1" }],
  [{ field: "_parentaccountid_value", op: "eq", value: "5F1A2B3C-0000-4D4E-8F90-A1B2C3D4E5F6" }],
  [{ field: "_parentaccountid_value", op: "eq", value: "abc) or (1 eq 1" }],
  [{ field: "revenue", op: "ge", value: 1000000 }, { field: "name", op: "contains", value: "100%" }],
  [{ field: "password", op: "eq", value: "x" }],
  [{ field: "revenue", op: "contains", value: "1" }],
  [{ field: "name", op: "eq or 1 eq 1", value: "x" }],
];

for (const criteria of cases) {
  try {
    console.log("OK: " + buildFilter(criteria));
  } catch (e) {
    console.log("Rejected: " + e.message);
  }
}
`;

export const owaspModule: ModuleDef = {
  slug: "sec-owasp",
  title: L("OWASP Top 10 and injection", "OWASP Top 10 та ін'єкції"),
  slides: [
    lecture("owasp-top-ten", L("The OWASP Top 10 through Dynamics 365 eyes", "OWASP Top 10 очима розробника Dynamics 365")),
    lecture("injection", L("Injection: SQL, OData, FetchXML and friends", "Ін'єкції: SQL, OData, FetchXML та інші")),
    jsPractice({
      slug: "odata-filter",
      title: L("Practice: A safe Web API $filter", "Практика: Безпечний $filter для Web API"),
      starter: `function buildFilter(criteria) {
  return criteria.map((c) => c.field + " " + c.op + " '" + c.value + "'").join(" and ");
}
` + ODATA_CASES,
      solution: `const FIELDS = { name: "string", statecode: "number", revenue: "number", _parentaccountid_value: "guid" };
const COMPARE = new Set(["eq", "ne", "gt", "ge", "lt", "le"]);
const TEXT_FUNCTIONS = new Set(["contains", "startswith", "endswith"]);
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function literal(field, type, value) {
  if (type === "string") {
    if (typeof value !== "string") throw new Error(field + " needs text");
    return "'" + value.replaceAll("'", "''") + "'";
  }
  if (type === "number") {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(field + " needs a number");
    return String(value);
  }
  if (typeof value !== "string" || !GUID.test(value)) throw new Error(field + " needs a GUID");
  return value.toLowerCase();
}

function condition({ field, op, value }) {
  if (!Object.hasOwn(FIELDS, field)) throw new Error("unknown field " + field);
  const type = FIELDS[field];
  if (TEXT_FUNCTIONS.has(op)) {
    if (type !== "string") throw new Error(op + " works only on text");
    return op + "(" + field + "," + literal(field, type, value) + ")";
  }
  if (!COMPARE.has(op)) throw new Error("unknown operator " + op);
  return field + " " + op + " " + literal(field, type, value);
}

function buildFilter(criteria) {
  return criteria.map(condition).join(" and ");
}
` + ODATA_CASES,
      expectedOutput: "OK: name eq 'O''Brien & Sons'\nOK: startswith(name,'Contoso') and statecode eq 0\nOK: name eq 'x'' or name ne ''y'\nRejected: revenue needs a number\nOK: _parentaccountid_value eq 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6\nRejected: _parentaccountid_value needs a GUID\nOK: revenue ge 1000000 and contains(name,'100%')\nRejected: unknown field password\nRejected: contains works only on text\nRejected: unknown operator eq or 1 eq 1\n",
    }),
    quiz("owasp-quiz", L("Quiz: OWASP Top 10 and injection", "Квіз: OWASP Top 10 та ін'єкції"), [
      q(
        "top-one",
        L("Which category tops the OWASP Top 10 in both the 2021 and the 2025 editions?", "Яка категорія очолює OWASP Top 10 і у виданні 2021, і у виданні 2025 року?"),
        [L("Injection", "Ін'єкції"), L("Broken Access Control", "Порушений контроль доступу"), L("Cryptographic Failures", "Криптографічні збої"), L("Security Misconfiguration", "Неправильна конфігурація безпеки")],
        "b",
      ),
      q(
        "odata-quote",
        L(
          "A form script builds a Web API filter `name eq '<text the user typed>'`. How must a single quote in the user's text be written inside the OData string literal?",
          "Скрипт форми будує фільтр Web API `name eq '<текст, який ввів користувач>'`. Як записати одинарну лапку з тексту користувача всередині рядкового літерала OData?",
        ),
        [L("Escape it with a backslash: \\'", "Екранувати зворотною скісною: \\'"), L("Double it: ''", "Подвоїти: ''"), L("Remove it", "Видалити її"), L("encodeURIComponent is enough", "Досить encodeURIComponent")],
        "b",
      ),
      q(
        "fetchxml",
        L(
          "A plug-in builds FetchXML with string concatenation from a value the user typed. What is the safest fix?",
          "Плагін будує FetchXML конкатенацією рядків зі значення, яке ввів користувач. Яке виправлення найбезпечніше?",
        ),
        [
          L("Use QueryExpression conditions", "Використати умови QueryExpression"),
          L("Run the plug-in as SYSTEM", "Запускати плагін як SYSTEM"),
          L("Check the value only in the form script", "Перевіряти значення лише в скрипті форми"),
          L("Wrap the query in try/catch", "Обгорнути запит у try/catch"),
        ],
        "a",
        L("Use QueryExpression with a ConditionExpression, or XML-escape the value with SecurityElement.Escape", "Використати QueryExpression з ConditionExpression або XML-екранувати значення через SecurityElement.Escape"),
      ),
      q(
        "validation-encoding",
        L("Which statements about validation and encoding are true? (choose all)", "Які твердження про валідацію й кодування правдиві? (оберіть усі)"),
        [
          L("Validate input against an allow-list as it enters", "Перевіряйте вхідні дані за списком дозволеного, щойно вони надходять"),
          L("Encode output for the context it goes into: HTML, URL, JavaScript, OData, XML", "Кодуйте вивід для контексту, в який він потрапляє: HTML, URL, JavaScript, OData, XML"),
          L("Once input is validated, output encoding is unnecessary", "Якщо вхід перевірено, кодувати вивід не потрібно"),
          L("A block-list of dangerous words stops injection", "Список заборонених слів зупиняє ін'єкції"),
        ],
        ["a", "b"],
      ),
      q(
        "supply-chain",
        L(
          "Your PCF control bundles an npm package that was taken over by an attacker. Which 2025 OWASP category is that?",
          "Ваш PCF-контрол містить npm-пакет, який захопив зловмисник. Яка це категорія OWASP 2025?",
        ),
        [L("Software Supply Chain Failures", "Збої ланцюга постачання ПЗ"), L("Injection", "Ін'єкції"), L("Insecure Design", "Небезпечний дизайн"), L("Authentication Failures", "Збої автентифікації")],
        "a",
      ),
    ]),
  ],
};
