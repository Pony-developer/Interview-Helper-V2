import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const objectsInterfacesModule: ModuleDef = {
  slug: "objects-interfaces",
  title: L("Object types and interfaces", "Типи об'єктів та інтерфейси"),
  slides: [
    lecture("object-types", L("Type aliases, interfaces and index signatures", "Псевдоніми типів, інтерфейси та індексні сигнатури")),
    lecture("structural-typing", L("Structural typing, extending and intersections", "Структурна типізація, розширення та перетини")),
    tsPractice({
      slug: "inventory",
      title: L("Practice: An inventory", "Практика: Склад"),
      starter: `interface Product {
  readonly sku: string;
  name: string;
  stock: number;
  tags: string[];
}

interface Inventory {
  [sku: string]: Product;
}

function addProduct(inventory: Inventory, product: Product): Inventory {
  return inventory;
}

function restock(inventory: Inventory, sku: string, quantity: number): Inventory {
  return inventory;
}

function skusByTag(inventory: Inventory): { [tag: string]: string[] } {
  return {};
}

function lowStock(inventory: Inventory, limit: number): string[] {
  return [];
}

let inv: Inventory = {};
inv = addProduct(inv, { sku: "T-1", name: "Green tea", stock: 4, tags: ["tea", "drinks"] });
inv = addProduct(inv, { sku: "C-7", name: "Coffee beans", stock: 0, tags: ["coffee", "drinks"] });
inv = addProduct(inv, { sku: "M-2", name: "Mug", stock: 12, tags: ["kitchen"] });
const before = inv;
inv = restock(inv, "C-7", 5);
console.log(before["C-7"].stock, inv["C-7"].stock, before === inv);
console.log(skusByTag(inv));
console.log(lowStock(inv, 5));
try {
  addProduct(inv, { sku: "M-2", name: "Another mug", stock: 1, tags: [] });
} catch (e) {
  console.log((e as Error).message);
}
try {
  restock(inv, "X-0", 1);
} catch (e) {
  console.log((e as Error).message);
}
`,
      solution: `interface Product {
  readonly sku: string;
  name: string;
  stock: number;
  tags: string[];
}

interface Inventory {
  [sku: string]: Product;
}

function addProduct(inventory: Inventory, product: Product): Inventory {
  if (product.sku in inventory) throw new Error(\`Duplicate SKU: \${product.sku}\`);
  return { ...inventory, [product.sku]: product };
}

function restock(inventory: Inventory, sku: string, quantity: number): Inventory {
  const product = inventory[sku];
  if (!product) throw new Error(\`Unknown SKU: \${sku}\`);
  return { ...inventory, [sku]: { ...product, stock: product.stock + quantity } };
}

function skusByTag(inventory: Inventory): { [tag: string]: string[] } {
  const result: { [tag: string]: string[] } = {};
  for (const product of Object.values(inventory)) {
    for (const tag of product.tags) (result[tag] ??= []).push(product.sku);
  }
  for (const tag of Object.keys(result)) result[tag].sort();
  return result;
}

function lowStock(inventory: Inventory, limit: number): string[] {
  return Object.values(inventory)
    .filter((product) => product.stock < limit)
    .sort((a, b) => a.stock - b.stock)
    .map((product) => \`\${product.name} (\${product.stock})\`);
}

let inv: Inventory = {};
inv = addProduct(inv, { sku: "T-1", name: "Green tea", stock: 4, tags: ["tea", "drinks"] });
inv = addProduct(inv, { sku: "C-7", name: "Coffee beans", stock: 0, tags: ["coffee", "drinks"] });
inv = addProduct(inv, { sku: "M-2", name: "Mug", stock: 12, tags: ["kitchen"] });
const before = inv;
inv = restock(inv, "C-7", 5);
console.log(before["C-7"].stock, inv["C-7"].stock, before === inv);
console.log(skusByTag(inv));
console.log(lowStock(inv, 5));
try {
  addProduct(inv, { sku: "M-2", name: "Another mug", stock: 1, tags: [] });
} catch (e) {
  console.log((e as Error).message);
}
try {
  restock(inv, "X-0", 1);
} catch (e) {
  console.log((e as Error).message);
}
`,
      expectedOutput: "0 5 false\n{\n  tea: [ 'T-1' ],\n  drinks: [ 'C-7', 'T-1' ],\n  coffee: [ 'C-7' ],\n  kitchen: [ 'M-2' ]\n}\n[ 'Green tea (4)' ]\nDuplicate SKU: M-2\nUnknown SKU: X-0\n",
    }),
    quiz("objects-quiz", L("Quiz: Object types and interfaces", "Квіз: Типи об'єктів та інтерфейси"), [
      q(
        "interface-vs-type",
        L("What can an `interface` do that a `type` alias can't?", "Що вміє `interface`, чого не вміє псевдонім `type`?"),
        [
          L("Describe an object", "Описати об'єкт"),
          L("Merge repeated declarations", "Зливати повторні оголошення"),
          L("Have optional properties", "Мати необов'язкові властивості"),
          L("Be used with `implements`", "Використовуватися з `implements`"),
        ],
        "b",
        L("Be declared twice and merge the declarations", "Бути оголошеним двічі й злити оголошення"),
      ),
      q(
        "type-only",
        L("Which of these can only be written with `type`, not with `interface`?", "Що з цього можна записати лише через `type`, а не через `interface`?"),
        [
          L("`{ id: number }`", "`{ id: number }`"),
          L("A union `\"a\" | \"b\"`", "Об'єднання `\"a\" | \"b\"`"),
          L("An object with methods", "Об'єкт із методами"),
          L("An object with an index signature", "Об'єкт з індексною сигнатурою"),
        ],
        "b",
      ),
      q(
        "excess",
        L("`type P = { x: number }`. Which line is an error?", "`type P = { x: number }`. Який рядок — помилка?"),
        [
          L("`const a = { x: 1, y: 2 }; const p: P = a;`", "`const a = { x: 1, y: 2 }; const p: P = a;`"),
          L("`const p: P = { x: 1, y: 2 };`", "`const p: P = { x: 1, y: 2 };`"),
          L("`const p: P = { x: 1 };`", "`const p: P = { x: 1 };`"),
          L("None of them", "Жоден"),
        ],
        "b",
      ),
      q(
        "readonly",
        L("`const u: { readonly tags: string[] }`. What does the compiler allow?", "`const u: { readonly tags: string[] }`. Що дозволить компілятор?"),
        [
          L("`u.tags = []`", "`u.tags = []`"),
          L("`u.tags.push(\"x\")`", "`u.tags.push(\"x\")`"),
          L("Both", "Обидва"),
          L("Neither", "Жодного"),
        ],
        "b",
      ),
      q(
        "intersection",
        L("What is `{ id: number } & { name: string }`?", "Що таке `{ id: number } & { name: string }`?"),
        [
          L("An object with either `id` or `name`", "Об'єкт або з `id`, або з `name`"),
          L("An object with both `id` and `name`", "Об'єкт і з `id`, і з `name`"),
          L("`never`", "`never`"),
          L("An error: `&` works only on numbers", "Помилка: `&` працює лише з числами"),
        ],
        "b",
      ),
      q(
        "index-signature",
        L("With `{ [key: string]: number }` and default settings, what is the type of `obj[\"missing\"]`?", "Для `{ [key: string]: number }` з налаштуваннями за замовчуванням який тип має `obj[\"missing\"]`?"),
        [
          L("`number`", "`number`"),
          L("`number | undefined`", "`number | undefined`"),
          L("`unknown`", "`unknown`"),
          L("An error", "Помилка"),
        ],
        "a",
        L("`number`, even though the key may be missing", "`number`, хоча ключа може й не бути"),
      ),
    ]),
  ],
};
