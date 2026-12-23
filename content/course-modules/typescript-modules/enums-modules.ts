import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const enumsModulesModule: ModuleDef = {
  slug: "enums-modules",
  title: L("Enums, modules and declaration files", "Enum, модулі та файли оголошень"),
  slides: [
    lecture("enums", L("Enums and their alternatives", "Enum та їхні альтернативи")),
    lecture("modules-declarations", L("Modules, .d.ts files and @types", "Модулі, файли .d.ts і @types")),
    tsPractice({
      slug: "ticket-queue",
      title: L("Practice: A support ticket queue", "Практика: Черга звернень підтримки"),
      starter: `enum Priority {
  Low = 1,
  Normal,
  High,
  Critical,
}

enum Status {
  New = "new",
  InProgress = "in-progress",
  Resolved = "resolved",
}

interface Ticket {
  id: number;
  title: string;
  priority: Priority;
  status: Status;
}

const NEXT: Record<Status, Status[]> = {
  [Status.New]: [Status.InProgress],
  [Status.InProgress]: [Status.Resolved, Status.New],
  [Status.Resolved]: [],
};

function label(ticket: Ticket): string {
  return "";
}

function queue(tickets: Ticket[]): string[] {
  return [];
}

function move(ticket: Ticket, to: Status): Ticket {
  return ticket;
}

function parsePriority(text: string): Priority | undefined {
  return undefined;
}

const tickets: Ticket[] = [
  { id: 1, title: "Typo on the invoice", priority: Priority.Low, status: Status.New },
  { id: 2, title: "Login fails", priority: Priority.Critical, status: Status.InProgress },
  { id: 3, title: "Export is slow", priority: Priority.Normal, status: Status.New },
  { id: 4, title: "Plugin timeout", priority: Priority.Critical, status: Status.New },
  { id: 5, title: "Old report", priority: Priority.High, status: Status.Resolved },
];
console.log(Priority.High, Priority[Priority.High], Status.InProgress);
console.log(queue(tickets));
const started = move(tickets[3], Status.InProgress);
console.log(label(started), tickets[3].status);
try {
  move(tickets[4], Status.New);
} catch (e) {
  console.log((e as Error).message);
}
console.log(["critical", "HIGH", "urgent", "2"].map(parsePriority));
`,
      solution: `enum Priority {
  Low = 1,
  Normal,
  High,
  Critical,
}

enum Status {
  New = "new",
  InProgress = "in-progress",
  Resolved = "resolved",
}

interface Ticket {
  id: number;
  title: string;
  priority: Priority;
  status: Status;
}

const NEXT: Record<Status, Status[]> = {
  [Status.New]: [Status.InProgress],
  [Status.InProgress]: [Status.Resolved, Status.New],
  [Status.Resolved]: [],
};

function label(ticket: Ticket): string {
  return \`#\${ticket.id} [\${Priority[ticket.priority]}] \${ticket.title} (\${ticket.status})\`;
}

function queue(tickets: Ticket[]): string[] {
  return tickets
    .filter((t) => t.status !== Status.Resolved)
    .sort((a, b) => b.priority - a.priority || a.id - b.id)
    .map(label);
}

function move(ticket: Ticket, to: Status): Ticket {
  if (!NEXT[ticket.status].includes(to)) {
    throw new Error(\`#\${ticket.id}: can't move from \${ticket.status} to \${to}\`);
  }
  return { ...ticket, status: to };
}

function parsePriority(text: string): Priority | undefined {
  const name = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  const value = (Priority as unknown as Record<string, Priority | string>)[name];
  return typeof value === "number" ? value : undefined;
}

const tickets: Ticket[] = [
  { id: 1, title: "Typo on the invoice", priority: Priority.Low, status: Status.New },
  { id: 2, title: "Login fails", priority: Priority.Critical, status: Status.InProgress },
  { id: 3, title: "Export is slow", priority: Priority.Normal, status: Status.New },
  { id: 4, title: "Plugin timeout", priority: Priority.Critical, status: Status.New },
  { id: 5, title: "Old report", priority: Priority.High, status: Status.Resolved },
];
console.log(Priority.High, Priority[Priority.High], Status.InProgress);
console.log(queue(tickets));
const started = move(tickets[3], Status.InProgress);
console.log(label(started), tickets[3].status);
try {
  move(tickets[4], Status.New);
} catch (e) {
  console.log((e as Error).message);
}
console.log(["critical", "HIGH", "urgent", "2"].map(parsePriority));
`,
      expectedOutput: "3 High in-progress\n[\n  '#2 [Critical] Login fails (in-progress)',\n  '#4 [Critical] Plugin timeout (new)',\n  '#3 [Normal] Export is slow (new)',\n  '#1 [Low] Typo on the invoice (new)'\n]\n#4 [Critical] Plugin timeout (in-progress) new\n#5: can't move from resolved to new\n[ 4, 3, undefined, undefined ]\n",
    }),
    quiz("enums-modules-quiz", L("Quiz: Enums and modules", "Квіз: Enum і модулі"), [
      q(
        "numeric-enum",
        L("`enum Level { Low = 1, Medium, High }`. What is `Level.High`?", "`enum Level { Low = 1, Medium, High }`. Чому дорівнює `Level.High`?"),
        [
          L("`2`", "`2`"),
          L("`3`", "`3`"),
          L("`\"High\"`", "`\"High\"`"),
          L("`undefined`", "`undefined`"),
        ],
        "b",
      ),
      q(
        "reverse",
        L("For that enum, what is `Level[3]`?", "Для того самого enum чим є `Level[3]`?"),
        [
          L("`\"High\"`", "`\"High\"`"),
          L("`undefined`", "`undefined`"),
          L("`3`", "`3`"),
          L("A compile error", "Помилка компіляції"),
        ],
        "a",
        L("`\"High\"`: numeric enums have a reverse mapping", "`\"High\"`: числові enum мають зворотне відображення"),
      ),
      q(
        "enum-runtime",
        L("Which statement about a regular (non-const) `enum` is true?", "Яке твердження про звичайний (не const) `enum` правильне?"),
        [
          L("It is erased like a type", "Його стирають, як тип"),
          L("It becomes a real JS object", "Він стає справжнім JS-об'єктом"),
          L("It can hold only strings", "Він може містити лише рядки"),
          L("It can't be used as a type", "Його не можна використати як тип"),
        ],
        "b",
        L("It compiles to a real JavaScript object", "Він компілюється в справжній об'єкт JavaScript"),
      ),
      q(
        "import-type",
        L("Why write `import type { User } from \"./user\"`?", "Навіщо писати `import type { User } from \"./user\"`?"),
        [
          L("It imports the type faster at run time", "Так тип імпортується швидше під час виконання"),
          L("The import is guaranteed to be erased", "Імпорт гарантовано стирається"),
          L("It makes `User` readonly", "Він робить `User` readonly"),
          L("It's required for every interface", "Він обов'язковий для кожного інтерфейсу"),
        ],
        "b",
        L("The import is guaranteed to be erased, so no runtime module is loaded for it", "Імпорт гарантовано стирається, тож модуль під час виконання для нього не завантажується"),
      ),
      q(
        "dts",
        L("What does a `.d.ts` file contain?", "Що містить файл `.d.ts`?"),
        [
          L("Compiled JavaScript", "Скомпільований JavaScript"),
          L("Only type declarations", "Лише оголошення типів"),
          L("Tests for the types", "Тести для типів"),
          L("The tsconfig settings", "Налаштування tsconfig"),
        ],
        "b",
        L("Only type declarations, no implementation", "Лише оголошення типів, без реалізації"),
      ),
      q(
        "at-types",
        L("A JavaScript library has no types of its own. Where do its types usually come from?", "JavaScript-бібліотека не має власних типів. Звідки вони зазвичай беруться?"),
        [
          L("From the `@types/<library>` package (DefinitelyTyped)", "З пакета `@types/<library>` (DefinitelyTyped)"),
          L("The compiler reads them from the JavaScript", "Компілятор читає їх із JavaScript"),
          L("From `tsconfig.json`", "З `tsconfig.json`"),
          L("They are downloaded at run time", "Їх завантажують під час виконання"),
        ],
        "a",
      ),
    ]),
  ],
};
