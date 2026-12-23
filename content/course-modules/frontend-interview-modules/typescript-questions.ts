import type { ModuleDef, SlideDef } from "../types";
import { question } from "./quiz";

/** Questions 1–10 of the TypeScript list: the type system. */
export const typescriptTypesQuiz: SlideDef = {
  kind: "quiz",
  slug: "typescript-types-quiz",
  title: { en: "The type system", uk: "Система типів" },
  questions: [
    question(
      "structural",
      [
        "What is structural typing? Which line is an error?\n\n```ts\ntype Point = { x: number };\nconst a = { x: 1, y: 2 };\nconst p1: Point = a;            // (1)\nconst p2: Point = { x: 1, y: 2 }; // (2)\n```",
        "Що таке структурна типізація? Який рядок — помилка?\n\n```ts\ntype Point = { x: number };\nconst a = { x: 1, y: 2 };\nconst p1: Point = a;            // (1)\nconst p2: Point = { x: 1, y: 2 }; // (2)\n```",
      ],
      [
        ["Both: TypeScript compares types by name", "Обидва: TypeScript порівнює типи за назвою"],
        ["Only (2): types are compared by shape", "Лише (2): типи порівнюються за формою"],
        ["Only (1): a variable must match the type exactly", "Лише (1): змінна мусить точно відповідати типу"],
        ["Neither: extra fields are always allowed", "Жоден: зайві поля завжди дозволені"],
      ],
      "b",
      [
          "Only (2): types are compared by shape, so extra fields are fine, but a fresh object literal gets an excess property check that catches typos",
          "Лише (2): типи порівнюються за формою, тож зайві поля дозволені, але свіжий об'єктний літерал проходить перевірку зайвих властивостей, яка ловить одруківки",
        ],
    ),
    question(
      "never-void",
      ["Which statements about `void` and `never` are true?", "Які твердження про `void` і `never` правильні?"],
      [
        ["`void` means a function's result isn't meant to be used", "`void` означає, що результат функції не призначений для використання"],
        ["`never` is the type with no values: a function that always throws, or a branch that can't be reached", "`never` — тип без значень: функція, що завжди кидає виняток, або недосяжна гілка"],
        ["`never` in the `default` of a switch over a union makes the compiler report a forgotten case", "`never` у `default` switch за об'єднанням змушує компілятор повідомити про забутий варіант"],
        ["`void` and `never` are the same thing", "`void` і `never` — те саме"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "union-intersection",
      ["What are `A | B` and `A & B` for object types?", "Що таке `A | B` і `A & B` для типів об'єктів?"],
      [
        ["`A | B` is one or the other; `A & B` has the members of both", "`A | B` — одне або інше; `A & B` має члени обох"],
        ["`A | B` has the members of both; `A & B` only the common ones", "`A | B` має члени обох; `A & B` — лише спільні"],
        ["Both are bitwise operators on numbers", "Обидва — бітові оператори над числами"],
        ["`A & B` is always `never`", "`A & B` завжди `never`"],
      ],
      "a",
      [
          "`A | B` is a value that is one or the other, so only common members are usable before narrowing; `A & B` has the members of both",
          "`A | B` — значення, що є одним або іншим, тож до звуження доступні лише спільні члени; `A & B` має члени обох",
        ],
    ),
    question(
      "literal-as-const",
      [
        "What is the type of `ROLES` and of `Role`?\n\n```ts\nconst ROLES = [\"admin\", \"editor\"] as const;\ntype Role = (typeof ROLES)[number];\n```",
        "Які типи мають `ROLES` і `Role`?\n\n```ts\nconst ROLES = [\"admin\", \"editor\"] as const;\ntype Role = (typeof ROLES)[number];\n```",
      ],
      [
        ["`string[]` and `string`", "`string[]` і `string`"],
        ["`readonly [\"admin\", \"editor\"]` and `\"admin\" | \"editor\"`", "`readonly [\"admin\", \"editor\"]` і `\"admin\" | \"editor\"`"],
        ["An enum and its values", "Enum та його значення"],
        ["`any[]` and `any`", "`any[]` і `any`"],
      ],
      "b",
      [
          "`readonly [\"admin\", \"editor\"]` and `\"admin\" | \"editor\"`: one array gives both the runtime list and the type",
          "`readonly [\"admin\", \"editor\"]` і `\"admin\" | \"editor\"`: один масив дає і список під час виконання, і тип",
        ],
    ),
    question(
      "inference",
      ["Where should you write explicit types, and where let TypeScript infer them?", "Де варто писати типи явно, а де дати TypeScript вивести їх самому?"],
      [
        ["Annotate every variable, or the compiler uses `any`", "Анотувати кожну змінну, інакше компілятор використає `any`"],
        ["Annotate function signatures, let it infer local variables", "Анотувати сигнатури функцій, а локальні змінні хай виводить сам"],
        ["Never annotate anything: inference covers parameters too", "Ніколи нічого не анотувати: виведення охоплює й параметри"],
        ["Annotate only classes", "Анотувати лише класи"],
      ],
      "b",
      [
          "Let it infer local variables; annotate function parameters, empty collections (`const ids: string[] = []`) and the results of exported functions, which are a contract",
          "Локальні змінні хай виводить сам; анотувати параметри функцій, порожні колекції (`const ids: string[] = []`) і результати експортованих функцій, які є контрактом",
        ],
    ),
    question(
      "strict-null",
      ["What does `strictNullChecks` change?", "Що змінює `strictNullChecks`?"],
      [
        ["`null` and `undefined` stop belonging to every type", "`null` і `undefined` перестають належати кожному типу"],
        ["It forbids `null` in the program entirely", "Він повністю забороняє `null` у програмі"],
        ["It checks for `null` at run time", "Він перевіряє на `null` під час виконання"],
        ["It replaces `null` with `undefined`", "Він замінює `null` на `undefined`"],
      ],
      "a",
      [
          "`null` and `undefined` stop belonging to every type: `string | undefined` must be checked (`if`, `?.`, `??`) before you call string methods on it",
          "`null` і `undefined` перестають належати кожному типу: `string | undefined` треба перевірити (`if`, `?.`, `??`), перш ніж викликати на ньому методи рядка",
        ],
    ),
    question(
      "as-satisfies",
      [
        "How do these differ?\n\n```ts\nconst a = { theme: \"dark\" } as Config;\nconst b = { theme: \"dark\" } satisfies Config;\n```",
        "Чим відрізняються ці рядки?\n\n```ts\nconst a = { theme: \"dark\" } as Config;\nconst b = { theme: \"dark\" } satisfies Config;\n```",
      ],
      [
        ["No difference", "Нічим"],
        ["`as` skips checks that `satisfies` makes", "`as` пропускає перевірки, які робить `satisfies`"],
        ["`satisfies` converts the object at run time", "`satisfies` перетворює об'єкт під час виконання"],
        ["`as` checks at run time, `satisfies` at compile time", "`as` перевіряє під час виконання, `satisfies` — під час компіляції"],
      ],
      "b",
      [
          "`as` is an assertion: you overrule the compiler, and missing fields aren't reported; `satisfies` checks the value against `Config` but keeps its own narrower type",
          "`as` — твердження: ви переважуєте компілятор, і відсутні поля не повідомляються; `satisfies` перевіряє значення на відповідність `Config`, але зберігає власний вужчий тип",
        ],
    ),
    question(
      "non-null",
      ["What does `document.getElementById(\"app\")!.focus()` do, and what is the risk?", "Що робить `document.getElementById(\"app\")!.focus()` і в чому ризик?"],
      [
        ["`!` checks for `null` and skips the call", "`!` перевіряє на `null` і пропускає виклик"],
        ["`!` tells the compiler the value isn't `null`", "`!` каже компілятору, що значення не `null`"],
        ["`!` negates the element", "`!` заперечує елемент"],
        ["It's a syntax error", "Це синтаксична помилка"],
      ],
      "b",
      [
          "`!` tells the compiler the value isn't `null`; nothing is checked, so if the element is missing the code throws at run time",
          "`!` каже компілятору, що значення не `null`; нічого не перевіряється, тож якщо елемента немає, код кине виняток під час виконання",
        ],
    ),
    question(
      "optional-undefined",
      ["How does `{ phone?: string }` differ from `{ phone: string | undefined }`?", "Чим `{ phone?: string }` відрізняється від `{ phone: string | undefined }`?"],
      [
        ["They are identical", "Вони ідентичні"],
        ["With `?` the property may be missing altogether", "З `?` властивості може взагалі не бути"],
        ["`?` makes the property `null`", "`?` робить властивість `null`"],
        ["The second one can't be assigned `undefined`", "Другому не можна присвоїти `undefined`"],
      ],
      "b",
      [
          "With `?` the property may be missing altogether; without it the key must be present, even if its value is `undefined`",
          "З `?` властивості може взагалі не бути; без нього ключ мусить бути, навіть якщо його значення `undefined`",
        ],
    ),
    question(
      "tuples-readonly",
      ["Which statements about tuples and readonly arrays are true?", "Які твердження про кортежі та readonly-масиви правильні?"],
      [
        ["`[string, number]` is a tuple: a fixed length with a type for each position", "`[string, number]` — кортеж: фіксована довжина й тип для кожної позиції"],
        ["`readonly string[]` has no `push` or assignment by index", "`readonly string[]` не має `push` і присвоєння за індексом"],
        ["`readonly` freezes the array at run time", "`readonly` заморожує масив під час виконання"],
        ["A React hook returning `[value, setValue]` is a typical tuple", "Хук React, що повертає `[value, setValue]`, — типовий кортеж"],
      ],
      ["a", "b", "d"],
    ),
  ],
};

/** Questions 11–22 of the TypeScript list: in depth. */
export const typescriptAdvancedQuiz: SlideDef = {
  kind: "quiz",
  slug: "typescript-advanced-quiz",
  title: { en: "In depth", uk: "Глибше" },
  questions: [
    question(
      "narrowing",
      ["Which checks narrow `value: string | number | Date`?", "Які перевірки звужують `value: string | number | Date`?"],
      [
        ["`typeof value === \"string\"`", "`typeof value === \"string\"`"],
        ["`value instanceof Date`", "`value instanceof Date`"],
        ["`value as string`", "`value as string`"],
        ["An early `return` for one case narrows the rest of the function", "Ранній `return` для одного варіанта звужує решту функції"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "discriminated",
      [
        "Why is this a good way to model a request's state?\n\n```ts\ntype State =\n  | { status: \"loading\" }\n  | { status: \"error\"; message: string }\n  | { status: \"ready\"; data: Item[] };\n```",
        "Чому це добрий спосіб змоделювати стан запиту?\n\n```ts\ntype State =\n  | { status: \"loading\" }\n  | { status: \"error\"; message: string }\n  | { status: \"ready\"; data: Item[] };\n```",
      ],
      [
        ["It's a discriminated union", "Це розмічене об'єднання"],
        ["It uses less memory than booleans", "Воно займає менше пам'яті, ніж булеві поля"],
        ["TypeScript checks the status at run time", "TypeScript перевіряє статус під час виконання"],
        ["It's required by React", "Цього вимагає React"],
      ],
      "a",
      [
          "It's a discriminated union: checking `status` narrows the object, `data` exists only when ready, and impossible combinations like loading-with-error can't be written",
          "Це розмічене об'єднання: перевірка `status` звужує об'єкт, `data` є лише в стані ready, а неможливі комбінації на кшталт «завантаження з помилкою» не записати",
        ],
    ),
    question(
      "keyof-generic",
      [
        "What does this signature guarantee?\n\n```ts\nfunction get<T, K extends keyof T>(obj: T, key: K): T[K]\n```",
        "Що гарантує ця сигнатура?\n\n```ts\nfunction get<T, K extends keyof T>(obj: T, key: K): T[K]\n```",
      ],
      [
        ["`key` exists on `obj`, and the result has its type", "`key` є в `obj`, а результат має його тип"],
        ["Any string key is allowed and the result is `any`", "Дозволено будь-який рядковий ключ, а результат — `any`"],
        ["The key is checked at run time", "Ключ перевіряється під час виконання"],
        ["The result is always `unknown`", "Результат завжди `unknown`"],
      ],
      "a",
      [
          "`key` must be a real key of `obj`, and the result has the type of that property: `get(user, \"age\")` is a `number`",
          "`key` мусить бути справжнім ключем `obj`, а результат має тип цієї властивості: `get(user, \"age\")` — це `number`",
        ],
    ),
    question(
      "utility",
      ["A PATCH endpoint accepts any subset of a `User`'s fields except `id`. Which type fits?", "PATCH-ендпоінт приймає будь-яку підмножину полів `User`, крім `id`. Який тип підходить?"],
      [
        ["`Pick<User, \"id\">`", "`Pick<User, \"id\">`"],
        ["`Partial<Omit<User, \"id\">>`", "`Partial<Omit<User, \"id\">>`"],
        ["`Required<User>`", "`Required<User>`"],
        ["`Record<\"id\", User>`", "`Record<\"id\", User>`"],
      ],
      "b",
    ),
    question(
      "derive",
      [
        "A library exports `createClient(options)` but not the type of its options or its result. How do you get them?",
        "Бібліотека експортує `createClient(options)`, але не тип його параметрів чи результату. Як їх отримати?",
      ],
      [
        ["Copy the types by hand from the docs", "Переписати типи вручну з документації"],
        ["Derive them", "Вивести їх"],
        ["Use `any`", "Використати `any`"],
        ["It's impossible without a `.d.ts`", "Без `.d.ts` це неможливо"],
      ],
      "b",
      [
          "Derive them: `Parameters<typeof createClient>[0]` and `ReturnType<typeof createClient>`, wrapped in `Awaited<…>` if it returns a promise",
          "Вивести їх: `Parameters<typeof createClient>[0]` і `ReturnType<typeof createClient>`, загорнувши в `Awaited<…>`, якщо функція повертає проміс",
        ],
    ),
    question(
      "mapped",
      ["How is `Partial<T>` implemented?", "Як реалізовано `Partial<T>`?"],
      [
        ["As a class that wraps the object", "Як клас, що обгортає об'єкт"],
        ["As a mapped type: `{ [K in keyof T]?: T[K] }`", "Як відображений тип: `{ [K in keyof T]?: T[K] }`"],
        ["As a conditional type: `T extends object ? T : never`", "Як умовний тип: `T extends object ? T : never`"],
        ["It's built into the compiler and can't be written in TypeScript", "Його вбудовано в компілятор, і на TypeScript його не написати"],
      ],
      "b",
    ),
    question(
      "conditional-infer",
      [
        "What is `X`?\n\n```ts\ntype Unwrap<T> = T extends Promise<infer U> ? U : T;\ntype X = Unwrap<Promise<User[]>>;\n```",
        "Чим є `X`?\n\n```ts\ntype Unwrap<T> = T extends Promise<infer U> ? U : T;\ntype X = Unwrap<Promise<User[]>>;\n```",
      ],
      [
        ["`Promise<User[]>`", "`Promise<User[]>`"],
        ["`User[]`", "`User[]`"],
        ["`User`", "`User`"],
        ["`never`", "`never`"],
      ],
      "b",
      ["`User[]`: `infer U` captures the type inside the promise", "`User[]`: `infer U` захоплює тип усередині промісу"],
    ),
    question(
      "template-literal",
      ["What can template literal types do?", "Що вміють шаблонні літеральні типи?"],
      [
        ["Build string unions: `` `on${Capitalize<\"click\" | \"focus\">}` `` is `\"onClick\" | \"onFocus\"`", "Будувати рядкові об'єднання: `` `on${Capitalize<\"click\" | \"focus\">}` `` — це `\"onClick\" | \"onFocus\"`"],
        ["Describe patterns like `` `${number}px` ``", "Описувати шаблони на кшталт `` `${number}px` ``"],
        ["Rename keys in a mapped type with `as`, for example to `getName`", "Перейменовувати ключі у відображеному типі через `as`, наприклад на `getName`"],
        ["Validate strings at run time", "Перевіряти рядки під час виконання"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "overloads",
      ["When are function overloads better than a union parameter?", "Коли перевантаження функції кращі за параметр-об'єднання?"],
      [
        ["When the result type depends on the argument", "Коли тип результату залежить від аргументу"],
        ["Always: unions are deprecated", "Завжди: об'єднання застаріли"],
        ["When the function has more than three parameters", "Коли функція має понад три параметри"],
        ["Overloads generate several functions at run time", "Перевантаження створюють кілька функцій під час виконання"],
      ],
      "a",
      [
          "When the result type depends on the argument, such as `parse(s: string): number` and `parse(a: string[]): number[]`; callers see only the overload signatures",
          "Коли тип результату залежить від аргументу, як-от `parse(s: string): number` і `parse(a: string[]): number[]`; викликачі бачать лише сигнатури перевантаження",
        ],
    ),
    question(
      "index-access",
      [
        "`const names: string[] = []; names[0].toUpperCase();` compiles. Why, and what helps?",
        "`const names: string[] = []; names[0].toUpperCase();` компілюється. Чому і що допоможе?",
      ],
      [
        ["It doesn't compile", "Це не компілюється"],
        ["Index access is assumed to exist by default", "Доступ за індексом типово вважається наявним"],
        ["`strict` already catches it", "`strict` уже це ловить"],
        ["Arrays are checked at run time", "Масиви перевіряються під час виконання"],
      ],
      "b",
      [
          "By default an index access is assumed to exist; `noUncheckedIndexedAccess` adds `| undefined` to `arr[i]` and `record[key]`",
          "За замовчуванням вважається, що елемент за індексом існує; `noUncheckedIndexedAccess` додає `| undefined` до `arr[i]` і `record[key]`",
        ],
    ),
    question(
      "augmentation",
      ["How do you add `window.appConfig` or a field on a library's interface without editing its code?", "Як додати `window.appConfig` або поле в інтерфейс бібліотеки, не змінюючи її коду?"],
      [
        ["Cast to `any` every time", "Щоразу приводити до `any`"],
        ["Declaration merging", "Злиття оголошень"],
        ["Edit the file in `node_modules`", "Змінити файл у `node_modules`"],
        ["Use a `type` alias with the same name", "Використати псевдонім `type` з тією самою назвою"],
      ],
      "b",
      [
          "Declaration merging: redeclare the interface (`declare global { interface Window { … } }`, or `declare module \"lib\" { interface … }`), and the declarations merge",
          "Злиття оголошень: оголосити інтерфейс повторно (`declare global { interface Window { … } }` або `declare module \"lib\" { interface … }`), і оголошення зіллються",
        ],
    ),
    question(
      "catch-unknown",
      ["What is the type of `e` in `catch (e)` under `strict`, and how do you use it?", "Який тип має `e` у `catch (e)` зі `strict` і як із ним працювати?"],
      [
        ["`Error`: just read `e.message`", "`Error`: просто читати `e.message`"],
        ["`unknown`, because any value can be thrown", "`unknown`, бо кинути можна будь-яке значення"],
        ["`any`, always", "Завжди `any`"],
        ["You can annotate it: `catch (e: HttpError)`", "Його можна анотувати: `catch (e: HttpError)`"],
      ],
      "b",
      [
          "`unknown`, because any value can be thrown: narrow it with `e instanceof Error` (or a helper) before reading `message`",
          "`unknown`, бо кинути можна будь-яке значення: звузити через `e instanceof Error` (або помічник), перш ніж читати `message`",
        ],
    ),
  ],
};

/** Questions 23–34 of the TypeScript list: TypeScript in practice. */
export const typescriptPracticeQuiz: SlideDef = {
  kind: "quiz",
  slug: "typescript-practice-quiz",
  title: { en: "In practice", uk: "На практиці" },
  questions: [
    question(
      "react-props",
      ["Which are good ways to type React components?", "Які способи типізації React-компонентів добрі?"],
      [
        ["Props as a type or interface: `function Button({ label, onClick }: ButtonProps)`", "Props як type чи interface: `function Button({ label, onClick }: ButtonProps)`"],
        ["`children: React.ReactNode` for anything renderable", "`children: React.ReactNode` для всього, що можна відрендерити"],
        ["`React.ComponentProps<\"button\">` to accept every native button attribute", "`React.ComponentProps<\"button\">`, щоб приймати всі нативні атрибути кнопки"],
        ["`props: any`, because JSX is checked anyway", "`props: any`, бо JSX усе одно перевіряється"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "react-hooks",
      ["How do you type `useState` for a user that loads later, and a ref to an input?", "Як типізувати `useState` для користувача, який завантажиться пізніше, і ref на поле введення?"],
      [
        ["`useState(null)` and `useRef()`: inference handles both", "`useState(null)` і `useRef()`: виведення впорається з обома"],
        ["`useState<User | null>(null)` and `useRef<HTMLInputElement>(null)`", "`useState<User | null>(null)` і `useRef<HTMLInputElement>(null)`"],
        ["`useState<any>()` and `useRef<any>()`", "`useState<any>()` і `useRef<any>()`"],
        ["Hooks can't be typed", "Хуки не можна типізувати"],
      ],
      "b",
      [
          "`useState<User | null>(null)` (otherwise the type is just `null`) and `useRef<HTMLInputElement>(null)`, checking `ref.current` before use",
          "`useState<User | null>(null)` (інакше тип буде просто `null`) і `useRef<HTMLInputElement>(null)` з перевіркою `ref.current` перед використанням",
        ],
    ),
    question(
      "events",
      ["What is the type of `e` in an `onChange` handler of an `<input>` in React?", "Який тип має `e` в обробнику `onChange` поля `<input>` у React?"],
      [
        ["`Event`", "`Event`"],
        ["`React.ChangeEvent<HTMLInputElement>`", "`React.ChangeEvent<HTMLInputElement>`"],
        ["`InputEvent<string>`", "`InputEvent<string>`"],
        ["`any`", "`any`"],
      ],
      "b",
      ["`React.ChangeEvent<HTMLInputElement>`; inline handlers get it by contextual typing", "`React.ChangeEvent<HTMLInputElement>`; вбудовані обробники отримують його через контекстну типізацію"],
    ),
    question(
      "api-validation",
      ["`const user = (await res.json()) as User`. What is wrong, and how do you fix it?", "`const user = (await res.json()) as User`. Що не так і як це виправити?"],
      [
        ["Nothing: `as` validates the JSON", "Нічого: `as` перевіряє JSON"],
        ["Nothing checks the data; validate it at run time", "Дані ніхто не перевіряє; валідуйте їх під час виконання"],
        ["Use `as unknown as User` instead", "Використати натомість `as unknown as User`"],
        ["Turn on `strict`", "Увімкнути `strict`"],
      ],
      "b",
      [
          "Types are erased, so the data isn't checked; treat it as `unknown` and validate at the border with a type guard or a schema library like Zod, which also gives you the type",
          "Типи стираються, тож дані не перевіряються; вважати їх `unknown` і перевіряти на межі type guard або бібліотекою схем, як Zod, яка ще й дає тип",
        ],
    ),
    question(
      "branded",
      ["`userId` and `orderId` are both strings and keep getting mixed up. What helps?", "`userId` і `orderId` — обидва рядки, і їх постійно плутають. Що допоможе?"],
      [
        ["Nothing: structural typing makes them the same", "Нічого: через структурну типізацію вони однакові"],
        ["Branded types", "Брендовані типи"],
        ["A `class UserId extends String`", "`class UserId extends String`"],
        ["An enum of all ids", "Enum з усіма id"],
      ],
      "b",
      [
          "Branded types: `type UserId = string & { readonly __brand: \"UserId\" }`, created only by a function that checks the value",
          "Брендовані типи: `type UserId = string & { readonly __brand: \"UserId\" }`, які створює лише функція, що перевіряє значення",
        ],
    ),
    question(
      "third-party-types",
      ["Where do the types of a third-party package come from?", "Звідки беруться типи стороннього пакета?"],
      [
        ["From the package itself, when it ships `.d.ts` files", "Із самого пакета, коли він постачає файли `.d.ts`"],
        ["From `@types/<package>` (DefinitelyTyped), for example `@types/xrm` for the Dynamics 365 client API", "З `@types/<package>` (DefinitelyTyped), наприклад `@types/xrm` для клієнтського API Dynamics 365"],
        ["From your own `declare module \"package\"` when nothing exists", "З власного `declare module \"package\"`, коли нічого немає"],
        ["TypeScript reads them from the package's JavaScript at run time", "TypeScript читає їх із JavaScript пакета під час виконання"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "tsconfig",
      ["Which tsconfig options would you turn on in a new project?", "Які опції tsconfig ви б увімкнули в новому проєкті?"],
      [
        ["`strict`", "`strict`"],
        ["`noUncheckedIndexedAccess`", "`noUncheckedIndexedAccess`"],
        ["`verbatimModuleSyntax` or `isolatedModules`, so single-file compilers can strip types safely", "`verbatimModuleSyntax` або `isolatedModules`, щоб компілятори по одному файлу безпечно вирізали типи"],
        ["`noImplicitAny: false`, to migrate faster", "`noImplicitAny: false`, щоб швидше мігрувати"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "bundler-check",
      ["The app builds with Vite and a type error reached production. Why?", "Застосунок збирається Vite, і помилка типів потрапила в продакшн. Чому?"],
      [
        ["Vite strips types without checking", "Vite прибирає типи без перевірки"],
        ["Vite ignores `.ts` files", "Vite ігнорує файли `.ts`"],
        ["Type errors can't be found before run time", "Помилки типів не можна знайти до виконання"],
        ["`strict` was on", "Було ввімкнено `strict`"],
      ],
      "a",
      [
          "Vite (esbuild) only strips types, it doesn't check them; CI needs a separate `tsc --noEmit` step",
          "Vite (esbuild) лише вирізає типи й не перевіряє їх; у CI потрібен окремий крок `tsc --noEmit`",
        ],
    ),
    question(
      "variance",
      [
        "Does this compile?\n\n```ts\nconst dogs: Dog[] = [];\nconst animals: Animal[] = dogs;\nanimals.push(new Cat());\n```",
        "Чи скомпілюється це?\n\n```ts\nconst dogs: Dog[] = [];\nconst animals: Animal[] = dogs;\nanimals.push(new Cat());\n```",
      ],
      [
        ["No: arrays are invariant", "Ні: масиви інваріантні"],
        ["Yes, though it's unsound", "Так, хоча це небезпечно"],
        ["Only with `as`", "Лише з `as`"],
        ["It fails at run time with a type error", "Під час виконання буде помилка типу"],
      ],
      "b",
      [
          "Yes: arrays are treated as covariant for convenience, which is unsound here (`dogs` now holds a cat); `readonly Dog[]` avoids it",
          "Так: для зручності масиви вважаються коваріантними, і тут це ненадійно (у `dogs` тепер кіт); `readonly Dog[]` цього уникає",
        ],
    ),
    question(
      "object-keys",
      ["Why does `Object.keys(user)` return `string[]` and not `(keyof User)[]`?", "Чому `Object.keys(user)` повертає `string[]`, а не `(keyof User)[]`?"],
      [
        ["It's a bug in the typings", "Це помилка в типах"],
        ["An object may have more keys than its type", "Об'єкт може мати більше ключів, ніж його тип"],
        ["Keys are always converted to numbers", "Ключі завжди перетворюються на числа"],
        ["Only in non-strict mode", "Лише в нестрогому режимі"],
      ],
      "b",
      [
          "Because of structural typing, an object may have more keys than its type lists, so `keyof User` would be a lie; cast deliberately or use `Object.entries`",
          "Через структурну типізацію об'єкт може мати більше ключів, ніж перелічує його тип, тож `keyof User` був би неправдою; приводьте тип свідомо або використовуйте `Object.entries`",
        ],
    ),
    question(
      "fast-checks",
      ["Type checking in a large monorepo has become slow. What helps?", "Перевірка типів у великому монорепозиторії стала повільною. Що допоможе?"],
      [
        ["Project references with `tsc -b`, so unchanged packages aren't rechecked", "Project references із `tsc -b`, щоб незмінені пакети не перевірялися знову"],
        ["`incremental` builds and `skipLibCheck`", "`incremental`-збирання та `skipLibCheck`"],
        ["Naming complex types and avoiding huge unions and deep conditional types", "Давати імена складним типам і уникати величезних об'єднань і глибоких умовних типів"],
        ["Replacing types with `any` everywhere", "Скрізь замінити типи на `any`"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "dynamics",
      ["How is TypeScript used on the client side of Dynamics 365?", "Як TypeScript використовують на клієнтській стороні Dynamics 365?"],
      [
        ["For PCF controls and bundled form scripts", "Для PCF-контролів і зібраних скриптів форм"],
        ["The platform compiles `.ts` web resources itself", "Платформа сама компілює веб-ресурси `.ts`"],
        ["It can't be used: Dynamics 365 accepts only JavaScript", "Його не можна використати: Dynamics 365 приймає лише JavaScript"],
        ["Only for plug-ins", "Лише для плагінів"],
      ],
      "a",
      [
          "PCF controls are TypeScript projects whose `IInputs`/`IOutputs` are generated from the manifest; form scripts use `@types/xrm` and are bundled into one JavaScript web resource",
          "PCF-контроли — це проєкти на TypeScript, у яких `IInputs`/`IOutputs` генеруються з маніфесту; скрипти форм використовують `@types/xrm` і збираються в один JavaScript-веб-ресурс",
        ],
    ),
  ],
};

export const typescriptQuestionsModule: ModuleDef = {
  slug: "typescript-interview-questions",
  title: { en: "TypeScript questions", uk: "Питання з TypeScript" },
  slides: [
    { kind: "lecture", slug: "typescript-questions", title: { en: "Questions", uk: "Питання" } },
    typescriptTypesQuiz,
    typescriptAdvancedQuiz,
    typescriptPracticeQuiz,
  ],
};
