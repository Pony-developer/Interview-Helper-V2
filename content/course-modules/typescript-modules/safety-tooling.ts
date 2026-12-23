import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const safetyToolingModule: ModuleDef = {
  slug: "safety-tooling",
  title: L("Safety at run time and tooling", "Безпека під час виконання та інструменти"),
  slides: [
    lecture("guards-validation", L("Validating data at the borders", "Перевірка даних на межах програми")),
    lecture("tsconfig-tooling", L("tsconfig, strict flags and the toolchain", "tsconfig, strict-прапорці та інструменти")),
    tsPractice({
      slug: "validate-order",
      title: L("Practice: Validate an incoming order", "Практика: Перевірка вхідного замовлення"),
      starter: `type Brand<T, B extends string> = T & { readonly __brand: B };
type OrderId = Brand<string, "OrderId">;
type Email = Brand<string, "Email">;

type OrderLine = { sku: string; qty: number; price: number };
type Order = { id: OrderId; customer: Email; lines: OrderLine[]; note?: string };

type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return false;
}

function asOrderId(value: string): OrderId {
  return value as OrderId;
}

function asEmail(value: string): Email {
  return value as Email;
}

function parseOrder(input: unknown): Result<Order> {
  return { ok: false, errors: [] };
}

function orderTotal(order: Order): number {
  return order.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
}

const good = JSON.parse(
  '{"id":"ORD-1042","customer":"Ann@Contoso.com","lines":[{"sku":"T-1","qty":2,"price":45.5},{"sku":"M-2","qty":1,"price":199}],"extra":true}',
);
const parsed = parseOrder(good);
console.log(parsed);
if (parsed.ok) console.log(orderTotal(parsed.value));
console.log(parseOrder({ id: "1042", customer: "ann", lines: [{ sku: "", qty: 0, price: -1 }, "x"], note: 5 }));
console.log(parseOrder({ id: "ORD-7", customer: "bob@fabrikam.com", lines: [] }));
console.log(parseOrder(null), parseOrder([1, 2]));
try {
  asOrderId("7");
} catch (e) {
  console.log((e as Error).message);
}
`,
      solution: `type Brand<T, B extends string> = T & { readonly __brand: B };
type OrderId = Brand<string, "OrderId">;
type Email = Brand<string, "Email">;

type OrderLine = { sku: string; qty: number; price: number };
type Order = { id: OrderId; customer: Email; lines: OrderLine[]; note?: string };

type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const ORDER_ID = /^ORD-\\d+$/;
const EMAIL = /^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$/i;

function asOrderId(value: string): OrderId {
  if (!ORDER_ID.test(value)) throw new Error(\`Not an order id: \${value}\`);
  return value as OrderId;
}

function asEmail(value: string): Email {
  if (!EMAIL.test(value)) throw new Error(\`Not an email: \${value}\`);
  return value.toLowerCase() as Email;
}

function parseLine(value: unknown, path: string, errors: string[]): OrderLine | undefined {
  if (!isRecord(value)) {
    errors.push(\`\${path}: expected an object\`);
    return undefined;
  }
  const { sku, qty, price } = value;
  const before = errors.length;
  if (typeof sku !== "string" || sku === "") errors.push(\`\${path}.sku: expected a non-empty string\`);
  if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) errors.push(\`\${path}.qty: expected a positive integer\`);
  if (typeof price !== "number" || price < 0) errors.push(\`\${path}.price: expected a number >= 0\`);
  return errors.length === before ? { sku: sku as string, qty: qty as number, price: price as number } : undefined;
}

function parseOrder(input: unknown): Result<Order> {
  if (!isRecord(input)) return { ok: false, errors: ["order: expected an object"] };
  const errors: string[] = [];

  let id: OrderId | undefined;
  if (typeof input.id === "string" && ORDER_ID.test(input.id)) id = asOrderId(input.id);
  else errors.push("id: expected ORD-<number>");

  let customer: Email | undefined;
  if (typeof input.customer === "string" && EMAIL.test(input.customer)) customer = asEmail(input.customer);
  else errors.push("customer: expected an email");

  const lines: OrderLine[] = [];
  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    errors.push("lines: expected at least one line");
  } else {
    input.lines.forEach((raw, i) => {
      const line = parseLine(raw, \`lines[\${i}]\`, errors);
      if (line) lines.push(line);
    });
  }

  if (input.note !== undefined && typeof input.note !== "string") errors.push("note: expected a string");

  if (errors.length || !id || !customer) return { ok: false, errors };
  const order: Order = { id, customer, lines };
  if (typeof input.note === "string") order.note = input.note;
  return { ok: true, value: order };
}

function orderTotal(order: Order): number {
  return order.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
}

const good = JSON.parse(
  '{"id":"ORD-1042","customer":"Ann@Contoso.com","lines":[{"sku":"T-1","qty":2,"price":45.5},{"sku":"M-2","qty":1,"price":199}],"extra":true}',
);
const parsed = parseOrder(good);
console.log(parsed);
if (parsed.ok) console.log(orderTotal(parsed.value));
console.log(parseOrder({ id: "1042", customer: "ann", lines: [{ sku: "", qty: 0, price: -1 }, "x"], note: 5 }));
console.log(parseOrder({ id: "ORD-7", customer: "bob@fabrikam.com", lines: [] }));
console.log(parseOrder(null), parseOrder([1, 2]));
try {
  asOrderId("7");
} catch (e) {
  console.log((e as Error).message);
}
`,
      expectedOutput: "{\n  ok: true,\n  value: {\n    id: 'ORD-1042',\n    customer: 'ann@contoso.com',\n    lines: [\n      { sku: 'T-1', qty: 2, price: 45.5 },\n      { sku: 'M-2', qty: 1, price: 199 }\n    ]\n  }\n}\n290\n{\n  ok: false,\n  errors: [\n    'id: expected ORD-<number>',\n    'customer: expected an email',\n    'lines[0].sku: expected a non-empty string',\n    'lines[0].qty: expected a positive integer',\n    'lines[0].price: expected a number >= 0',\n    'lines[1]: expected an object',\n    'note: expected a string'\n  ]\n}\n{ ok: false, errors: [ 'lines: expected at least one line' ] }\n{ ok: false, errors: [ 'order: expected an object' ] } { ok: false, errors: [ 'order: expected an object' ] }\nNot an order id: 7\n",
    }),
    quiz("safety-quiz", L("Quiz: Safety at run time and tooling", "Квіз: Безпека під час виконання та інструменти"), [
      q(
        "as-check",
        L("`const order = JSON.parse(body) as Order`. What is checked at run time?", "`const order = JSON.parse(body) as Order`. Що перевіряється під час виконання?"),
        [
          L("That every field of `Order` is present", "Що є кожне поле `Order`"),
          L("That the types of the fields match", "Що типи полів збігаються"),
          L("Nothing", "Нічого"),
          L("Only that the result is an object", "Лише те, що результат — об'єкт"),
        ],
        "c",
      ),
      q(
        "asserts",
        L("What does `function assertIsUser(x: unknown): asserts x is User` promise?", "Що обіцяє `function assertIsUser(x: unknown): asserts x is User`?"),
        [
          L("It returns `true` or `false`", "Вона повертає `true` або `false`"),
          L("If it returns, `x` is a `User`", "Якщо повернулася, `x` — це `User`"),
          L("It converts `x` to a `User`", "Вона перетворює `x` на `User`"),
          L("It is checked by the compiler", "Її перевіряє компілятор"),
        ],
        "b",
        L("If it returns at all, `x` is a `User` from then on", "Якщо вона взагалі повернулася, далі `x` — це `User`"),
      ),
      q(
        "brand",
        L("What problem do branded types like `type OrderId = string & { __brand: \"OrderId\" }` solve?", "Яку проблему розв'язують брендовані типи на кшталт `type OrderId = string & { __brand: \"OrderId\" }`?"),
        [
          L("They make strings faster", "Вони пришвидшують рядки"),
          L("They stop ids of different kinds being mixed up", "Не дають переплутати схожі значення"),
          L("They validate the string at run time by themselves", "Вони самі перевіряють рядок під час виконання"),
          L("They encrypt the value", "Вони шифрують значення"),
        ],
        "b",
        L("They stop values with the same shape but different meaning from being mixed up", "Вони не дають переплутати значення однакової форми, але різного змісту"),
      ),
      q(
        "unchecked-index",
        L("What does `noUncheckedIndexedAccess` change?", "Що змінює `noUncheckedIndexedAccess`?"),
        [
          L("Indexing adds `| undefined`", "Індексування додає `| undefined`"),
          L("Arrays can't be indexed", "Масиви не можна індексувати"),
          L("Index signatures are forbidden", "Індексні сигнатури заборонено"),
          L("Indexing is checked at run time", "Індексування перевіряється під час виконання"),
        ],
        "a",
        L("`arr[i]` and `record[key]` get `| undefined` in their type", "`arr[i]` і `record[key]` отримують `| undefined` у своєму типі"),
      ),
      q(
        "noemit",
        L("A project builds with Vite (esbuild). Which step actually finds type errors?", "Проєкт збирається Vite (esbuild). Який крок насправді знаходить помилки типів?"),
        [
          L("The Vite build itself", "Саме збирання Vite"),
          L("`tsc --noEmit`", "`tsc --noEmit`"),
          L("The browser", "Браузер"),
          L("`npm install`", "`npm install`"),
        ],
        "b",
        L("`tsc --noEmit`, in the editor and in CI", "`tsc --noEmit`, у редакторі та в CI"),
      ),
      q(
        "skiplibcheck",
        L("What does `skipLibCheck: true` skip?", "Що пропускає `skipLibCheck: true`?"),
        [
          L("Type checking of your own `.ts` files", "Перевірку типів ваших власних файлів `.ts`"),
          L("Type checking inside `.d.ts` declaration files", "Перевірку типів усередині файлів оголошень `.d.ts`"),
          L("Installing `@types` packages", "Встановлення пакетів `@types`"),
          L("Linting", "Лінтинг"),
        ],
        "b",
      ),
    ]),
  ],
};
