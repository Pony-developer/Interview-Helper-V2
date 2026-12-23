import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const utilityConditionalModule: ModuleDef = {
  slug: "utility-conditional",
  title: L("Utility and conditional types", "Службові та умовні типи"),
  slides: [
    lecture("utility-types", L("The built-in utility types", "Вбудовані службові типи")),
    lecture("conditional-types", L("Conditional types and infer", "Умовні типи та infer")),
    tsPractice({
      slug: "record-patches",
      title: L("Practice: Patches and record helpers", "Практика: Патчі та помічники для записів"),
      starter: `type Account = {
  readonly id: string;
  name: string;
  revenue: number;
  industry: "retail" | "finance" | "it";
  phone?: string;
};

type AccountPatch = Partial<Omit<Account, "id">>;

function pick<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Pick<T, K> {
  return {} as Pick<T, K>;
}

function omit<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Omit<T, K> {
  return obj;
}

function applyPatch<T extends { readonly id: string }>(entity: T, patch: Partial<Omit<T, "id">>): T {
  return entity;
}

function changes<T extends object>(before: T, after: T): Partial<T> {
  return {};
}

function countBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Partial<Record<K, number>> {
  return {};
}

const contoso: Account = { id: "A-1", name: "Contoso", revenue: 1_200_000, industry: "retail" };
console.log(pick(contoso, "name", "industry"));
console.log(omit(contoso, "id", "revenue"));
const patch: AccountPatch = { revenue: 1_500_000, phone: "+380441234567" };
const updated = applyPatch(contoso, patch);
console.log(updated, contoso.revenue);
console.log(changes(contoso, updated));
console.log(changes(contoso, { ...contoso }));
const all: Account[] = [
  contoso,
  { id: "A-2", name: "Fabrikam", revenue: 300_000, industry: "it" },
  { id: "A-3", name: "Litware", revenue: 950_000, industry: "it" },
];
console.log(countBy(all, (a) => a.industry));
console.log(countBy(all, (a) => (a.revenue >= 1_000_000 ? "large" : "small")));
`,
      solution: `type Account = {
  readonly id: string;
  name: string;
  revenue: number;
  industry: "retail" | "finance" | "it";
  phone?: string;
};

type AccountPatch = Partial<Omit<Account, "id">>;

function pick<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const key of keys) if (key in obj) out[key] = obj[key];
  return out;
}

function omit<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Omit<T, K> {
  const out = { ...obj };
  for (const key of keys) delete out[key];
  return out;
}

function applyPatch<T extends { readonly id: string }>(entity: T, patch: Partial<Omit<T, "id">>): T {
  return { ...entity, ...patch, id: entity.id };
}

function changes<T extends object>(before: T, after: T): Partial<T> {
  const out: Partial<T> = {};
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]) as Set<keyof T>;
  for (const key of keys) if (before[key] !== after[key]) out[key] = after[key];
  return out;
}

function countBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Partial<Record<K, number>> {
  const counts: Partial<Record<K, number>> = {};
  for (const item of items) {
    const key = keyOf(item);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

const contoso: Account = { id: "A-1", name: "Contoso", revenue: 1_200_000, industry: "retail" };
console.log(pick(contoso, "name", "industry"));
console.log(omit(contoso, "id", "revenue"));
const patch: AccountPatch = { revenue: 1_500_000, phone: "+380441234567" };
const updated = applyPatch(contoso, patch);
console.log(updated, contoso.revenue);
console.log(changes(contoso, updated));
console.log(changes(contoso, { ...contoso }));
const all: Account[] = [
  contoso,
  { id: "A-2", name: "Fabrikam", revenue: 300_000, industry: "it" },
  { id: "A-3", name: "Litware", revenue: 950_000, industry: "it" },
];
console.log(countBy(all, (a) => a.industry));
console.log(countBy(all, (a) => (a.revenue >= 1_000_000 ? "large" : "small")));
`,
      expectedOutput: "{ name: 'Contoso', industry: 'retail' }\n{ name: 'Contoso', industry: 'retail' }\n{\n  id: 'A-1',\n  name: 'Contoso',\n  revenue: 1500000,\n  industry: 'retail',\n  phone: '+380441234567'\n} 1200000\n{ revenue: 1500000, phone: '+380441234567' }\n{}\n{ retail: 1, it: 2 }\n{ large: 1, small: 2 }\n",
    }),
    quiz("utility-quiz", L("Quiz: Utility and conditional types", "Квіз: Службові та умовні типи"), [
      q(
        "partial",
        L("Which utility type makes every property optional?", "Який службовий тип робить кожну властивість необов'язковою?"),
        [
          L("`Required<T>`", "`Required<T>`"),
          L("`Partial<T>`", "`Partial<T>`"),
          L("`Optional<T>`", "`Optional<T>`"),
          L("`Nullable<T>`", "`Nullable<T>`"),
        ],
        "b",
      ),
      q(
        "omit-pick",
        L("`type User = { id: number; name: string; password: string }`. Which types equal `{ id: number; name: string }`? Choose all that apply.", "`type User = { id: number; name: string; password: string }`. Які типи дорівнюють `{ id: number; name: string }`? Оберіть усі."),
        [
          L("`Pick<User, \"id\" | \"name\">`", "`Pick<User, \"id\" | \"name\">`"),
          L("`Omit<User, \"password\">`", "`Omit<User, \"password\">`"),
          L("`Exclude<User, \"password\">`", "`Exclude<User, \"password\">`"),
          L("`Partial<User>`", "`Partial<User>`"),
        ],
        ["a", "b"],
      ),
      q(
        "exclude",
        L("What is `Exclude<\"a\" | \"b\" | \"c\", \"a\">`?", "Чим є `Exclude<\"a\" | \"b\" | \"c\", \"a\">`?"),
        [
          L("`\"a\"`", "`\"a\"`"),
          L("`\"b\" | \"c\"`", "`\"b\" | \"c\"`"),
          L("`never`", "`never`"),
          L("`\"a\" | \"b\" | \"c\"`", "`\"a\" | \"b\" | \"c\"`"),
        ],
        "b",
      ),
      q(
        "return-type",
        L("`async function load() { return { id: 1 }; }`. What is `Awaited<ReturnType<typeof load>>`?", "`async function load() { return { id: 1 }; }`. Чим є `Awaited<ReturnType<typeof load>>`?"),
        [
          L("`Promise<{ id: number }>`", "`Promise<{ id: number }>`"),
          L("`{ id: number }`", "`{ id: number }`"),
          L("`() => Promise<{ id: number }>`", "`() => Promise<{ id: number }>`"),
          L("`unknown`", "`unknown`"),
        ],
        "b",
      ),
      q(
        "distributive",
        L("`type ToArray<T> = T extends unknown ? T[] : never`. What is `ToArray<string | number>`?", "`type ToArray<T> = T extends unknown ? T[] : never`. Чим є `ToArray<string | number>`?"),
        [
          L("`(string | number)[]`", "`(string | number)[]`"),
          L("`string[] | number[]`", "`string[] | number[]`"),
          L("`never`", "`never`"),
          L("`[string, number]`", "`[string, number]`"),
        ],
        "b",
      ),
      q(
        "infer",
        L("What does `infer` do in `T extends Promise<infer U> ? U : T`?", "Що робить `infer` у `T extends Promise<infer U> ? U : T`?"),
        [
          L("Awaits the promise", "Очікує проміс"),
          L("Captures the type found there", "Захоплює знайдений там тип"),
          L("Makes `U` optional", "Робить `U` необов'язковим"),
          L("Checks the type at run time", "Перевіряє тип під час виконання"),
        ],
        "b",
        L("Declares `U` and captures the type found in that position", "Оголошує `U` і захоплює тип, знайдений на цій позиції"),
      ),
    ]),
  ],
};
