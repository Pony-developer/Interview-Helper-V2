import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const unionsNarrowingModule: ModuleDef = {
  slug: "unions-narrowing",
  title: L("Unions and narrowing", "Об'єднання та звуження"),
  slides: [
    lecture("narrowing", L("Narrowing: how the compiler follows your checks", "Звуження: як компілятор стежить за вашими перевірками")),
    lecture("discriminated-unions", L("Discriminated unions and exhaustive checks", "Розмічені об'єднання та перевірка вичерпності")),
    tsPractice({
      slug: "payments",
      title: L("Practice: Payment events", "Практика: Події оплат"),
      starter: `type Payment =
  | { type: "card"; amount: number; last4: string }
  | { type: "transfer"; amount: number; iban: string; fee?: number }
  | { type: "refund"; amount: number; of: string };

function assertNever(value: never): never {
  throw new Error(\`Unexpected: \${JSON.stringify(value)}\`);
}

function describe(p: Payment): string {
  return "";
}

function balance(payments: Payment[]): number {
  return 0;
}

function parseAmount(input: string | number | null | undefined): number | null {
  return null;
}

const payments: Payment[] = [
  { type: "card", amount: 250, last4: "4242" },
  { type: "transfer", amount: 1000, iban: "UA213223130000026007233566001", fee: 5 },
  { type: "refund", amount: 250, of: "INV-17" },
  { type: "transfer", amount: 40, iban: "UA903052992990004149123456789" },
];
for (const p of payments) console.log(describe(p));
console.log("Balance:", balance(payments));
console.log([12, "7.50", " 3 ", "abc", "", null, undefined, -1, Number.NaN].map(parseAmount));
try {
  describe({ type: "cash", amount: 5 } as unknown as Payment);
} catch (e) {
  console.log((e as Error).message);
}
`,
      solution: `type Payment =
  | { type: "card"; amount: number; last4: string }
  | { type: "transfer"; amount: number; iban: string; fee?: number }
  | { type: "refund"; amount: number; of: string };

function assertNever(value: never): never {
  throw new Error(\`Unexpected: \${JSON.stringify(value)}\`);
}

function describe(p: Payment): string {
  switch (p.type) {
    case "card":
      return \`Card **** \${p.last4}: +\${p.amount}\`;
    case "transfer":
      return \`Transfer from ...\${p.iban.slice(-4)}: +\${p.amount}\${p.fee ? \` (fee \${p.fee})\` : ""}\`;
    case "refund":
      return \`Refund for \${p.of}: -\${p.amount}\`;
    default:
      return assertNever(p);
  }
}

function balance(payments: Payment[]): number {
  let total = 0;
  for (const p of payments) {
    if (p.type === "refund") total -= p.amount;
    else if (p.type === "transfer") total += p.amount - (p.fee ?? 0);
    else total += p.amount;
  }
  return total;
}

function parseAmount(input: string | number | null | undefined): number | null {
  if (input == null) return null;
  const value = typeof input === "number" ? input : input.trim() === "" ? Number.NaN : Number(input);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

const payments: Payment[] = [
  { type: "card", amount: 250, last4: "4242" },
  { type: "transfer", amount: 1000, iban: "UA213223130000026007233566001", fee: 5 },
  { type: "refund", amount: 250, of: "INV-17" },
  { type: "transfer", amount: 40, iban: "UA903052992990004149123456789" },
];
for (const p of payments) console.log(describe(p));
console.log("Balance:", balance(payments));
console.log([12, "7.50", " 3 ", "abc", "", null, undefined, -1, Number.NaN].map(parseAmount));
try {
  describe({ type: "cash", amount: 5 } as unknown as Payment);
} catch (e) {
  console.log((e as Error).message);
}
`,
      expectedOutput: "Card **** 4242: +250\nTransfer from ...6001: +1000 (fee 5)\nRefund for INV-17: -250\nTransfer from ...6789: +40\nBalance: 1035\n[ 12, 7.5, 3, null, null, null, null, null, null ]\nUnexpected: {\"type\":\"cash\",\"amount\":5}\n",
    }),
    quiz("narrowing-quiz", L("Quiz: Unions and narrowing", "Квіз: Об'єднання та звуження"), [
      q(
        "union-access",
        L("`function f(x: string | number)`. What can you call on `x` without any check?", "`function f(x: string | number)`. Що можна викликати на `x` без жодної перевірки?"),
        [
          L("`x.toUpperCase()`", "`x.toUpperCase()`"),
          L("`x.toFixed()`", "`x.toFixed()`"),
          L("`x.toString()`", "`x.toString()`"),
          L("Nothing", "Нічого"),
        ],
        "c",
      ),
      q(
        "typeof-null",
        L("`x: string[] | null`. Why doesn't `if (typeof x === \"object\")` narrow `x` to `string[]`?", "`x: string[] | null`. Чому `if (typeof x === \"object\")` не звужує `x` до `string[]`?"),
        [
          L("`typeof` doesn't narrow arrays", "`typeof` не звужує масиви"),
          L("`typeof null` is `\"object\"` too", "`typeof null` теж дорівнює `\"object\"`"),
          L("Arrays have `typeof` equal to `\"array\"`", "Для масивів `typeof` дорівнює `\"array\"`"),
          L("It does narrow it", "Звужує"),
        ],
        "b",
      ),
      q(
        "discriminant",
        L("What makes a union of objects *discriminated*?", "Що робить об'єднання об'єктів *розміченим*?"),
        [
          L("Every member is an interface", "Кожен член — інтерфейс"),
          L("A shared property with literal types", "Спільна властивість із літералами"),
          L("Members have no common properties", "Члени не мають спільних властивостей"),
          L("It is declared with `enum`", "Його оголошено через `enum`"),
        ],
        "b",
        L("A common property with a different literal type in each member", "Спільна властивість із різним літеральним типом у кожному члені"),
      ),
      q(
        "never-check",
        L("Why call `assertNever(x)` in the `default` branch of a switch over a union?", "Навіщо викликати `assertNever(x)` у гілці `default` switch за об'єднанням?"),
        [
          L("To speed the switch up", "Щоб пришвидшити switch"),
          L("So a missed `case` is a compile error", "Щоб пропущений `case` не компілювався"),
          L("Because `switch` requires `default`", "Бо `switch` вимагає `default`"),
          L("To convert `x` to `never` at run time", "Щоб перетворити `x` на `never` під час виконання"),
        ],
        "b",
        L("So that adding a new member without a `case` becomes a compile error", "Щоб додавання нового члена без `case` стало помилкою компіляції"),
      ),
      q(
        "type-predicate",
        L("What does the return type `value is string` mean?", "Що означає тип результату `value is string`?"),
        [
          L("The function returns a string", "Функція повертає рядок"),
          L("If it returns true, `value` is a string", "Якщо повернулося `true`, `value` — рядок"),
          L("The function throws if `value` isn't a string", "Функція кидає виняток, якщо `value` не рядок"),
          L("It converts `value` to a string", "Вона перетворює `value` на рядок"),
        ],
        "b",
        L("The function returns a boolean, and `true` means `value` is a string", "Функція повертає boolean, і `true` означає, що `value` — рядок"),
      ),
      q(
        "in-operator",
        L("Which checks narrow `Fish | Bird`, where only `Fish` has `swim`? Choose all that apply.", "Які перевірки звужують `Fish | Bird`, де лише `Fish` має `swim`? Оберіть усі правильні."),
        [
          L("`if (\"swim\" in pet)`", "`if (\"swim\" in pet)`"),
          L("`if (pet instanceof Fish)`, when Fish is a class", "`if (pet instanceof Fish)`, коли Fish — клас"),
          L("`if (pet as Fish)`", "`if (pet as Fish)`"),
          L("`if (isFish(pet))` with `isFish(p): p is Fish`", "`if (isFish(pet))` з `isFish(p): p is Fish`"),
        ],
        ["a", "b", "d"],
      ),
    ]),
  ],
};
