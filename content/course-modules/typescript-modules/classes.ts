import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const classesModule: ModuleDef = {
  slug: "classes",
  title: L("Classes in TypeScript", "Класи в TypeScript"),
  slides: [
    lecture("ts-classes", L("Fields, modifiers and parameter properties", "Поля, модифікатори та параметри-властивості")),
    lecture("abstract-implements", L("Abstract classes, implements and private fields", "Абстрактні класи, implements і приватні поля")),
    tsPractice({
      slug: "notifications",
      title: L("Practice: Notification channels", "Практика: Канали сповіщень"),
      starter: `interface Message {
  to: string;
  text: string;
}

abstract class Channel {
  static sent = 0;
  protected readonly log: string[] = [];

  constructor(public readonly name: string) {}

  abstract validate(to: string): boolean;
  protected abstract format(message: Message): string;

  send(message: Message): boolean {
    return false;
  }

  history(): readonly string[] {
    return this.log;
  }
}

class EmailChannel extends Channel {
  constructor() {
    super("email");
  }
  validate(to: string): boolean {
    return false;
  }
  protected format(message: Message): string {
    return "";
  }
}

class SmsChannel extends Channel {
  #limit: number;
  constructor(limit: number) {
    super("sms");
    this.#limit = limit;
  }
  validate(to: string): boolean {
    return false;
  }
  protected format(message: Message): string {
    return "";
  }
}

const email = new EmailChannel();
const sms = new SmsChannel(20);
console.log(email.send({ to: "ann@contoso.com", text: "Your order has shipped" }));
console.log(email.send({ to: "not-an-email", text: "Hi" }));
console.log(sms.send({ to: "+380501234567", text: "Your code is 4812. Do not share it." }));
console.log(sms.send({ to: "0501234567", text: "Hi" }));
console.log(email.history());
console.log(sms.history());
console.log("Sent:", Channel.sent);
`,
      solution: `interface Message {
  to: string;
  text: string;
}

abstract class Channel {
  static sent = 0;
  protected readonly log: string[] = [];

  constructor(public readonly name: string) {}

  abstract validate(to: string): boolean;
  protected abstract format(message: Message): string;

  send(message: Message): boolean {
    if (!this.validate(message.to)) {
      this.log.push(\`rejected \${message.to}\`);
      return false;
    }
    this.log.push(this.format(message));
    Channel.sent++;
    return true;
  }

  history(): readonly string[] {
    return this.log;
  }
}

class EmailChannel extends Channel {
  constructor() {
    super("email");
  }
  validate(to: string): boolean {
    return /^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$/i.test(to);
  }
  protected format(message: Message): string {
    return \`[\${this.name}] \${message.to}: \${message.text}\`;
  }
}

class SmsChannel extends Channel {
  #limit: number;
  constructor(limit: number) {
    super("sms");
    this.#limit = limit;
  }
  validate(to: string): boolean {
    return /^\\+\\d{10,15}$/.test(to);
  }
  protected format(message: Message): string {
    const text = message.text.length > this.#limit ? message.text.slice(0, this.#limit - 1) + "…" : message.text;
    return \`[\${this.name}] \${message.to}: \${text}\`;
  }
}

const email = new EmailChannel();
const sms = new SmsChannel(20);
console.log(email.send({ to: "ann@contoso.com", text: "Your order has shipped" }));
console.log(email.send({ to: "not-an-email", text: "Hi" }));
console.log(sms.send({ to: "+380501234567", text: "Your code is 4812. Do not share it." }));
console.log(sms.send({ to: "0501234567", text: "Hi" }));
console.log(email.history());
console.log(sms.history());
console.log("Sent:", Channel.sent);
`,
      expectedOutput: "true\nfalse\ntrue\nfalse\n[\n  '[email] ann@contoso.com: Your order has shipped',\n  'rejected not-an-email'\n]\n[ '[sms] +380501234567: Your code is 4812. …', 'rejected 0501234567' ]\nSent: 2\n",
    }),
    quiz("classes-quiz", L("Quiz: Classes", "Квіз: Класи"), [
      q(
        "param-property",
        L("What does `constructor(private readonly id: string) {}` do?", "Що робить `constructor(private readonly id: string) {}`?"),
        [
          L("Declares a parameter only", "Лише оголошує параметр"),
          L("Declares and fills a field `id`", "Оголошує й заповнює поле `id`"),
          L("Creates a getter `id`", "Створює геттер `id`"),
          L("Makes the constructor private", "Робить конструктор приватним"),
        ],
        "b",
        L("Declares a private readonly field `id` and assigns the argument to it", "Оголошує приватне readonly-поле `id` і присвоює йому аргумент"),
      ),
      q(
        "private-runtime",
        L("How does `private x` differ from `#x`?", "Чим `private x` відрізняється від `#x`?"),
        [
          L("They are the same", "Нічим"),
          L("Only the compiler checks `private`", "`private` перевіряє лише компілятор"),
          L("`#x` works only in static methods", "`#x` працює лише в статичних методах"),
          L("`private` is faster", "`private` швидший"),
        ],
        "b",
        L("`private` is checked only by the compiler; `#x` is private at run time too", "`private` перевіряє лише компілятор; `#x` приватне й під час виконання"),
      ),
      q(
        "protected",
        L("Where is a `protected` member accessible?", "Де доступний `protected`-член?"),
        [
          L("Everywhere", "Усюди"),
          L("Only inside the declaring class", "Лише всередині класу, що його оголосив"),
          L("Inside the class and its subclasses", "Усередині класу та його нащадків"),
          L("Only in the same file", "Лише в тому самому файлі"),
        ],
        "c",
      ),
      q(
        "abstract",
        L("Which statements about an `abstract` class are true? Choose all that apply.", "Які твердження про `abstract`-клас правильні? Оберіть усі."),
        [
          L("You can't call `new` on it", "Для нього не можна викликати `new`"),
          L("It may contain implemented methods", "Він може містити реалізовані методи"),
          L("Subclasses must implement its abstract members", "Нащадки мусять реалізувати його абстрактні члени"),
          L("It disappears completely in the JavaScript output", "Він повністю зникає в JavaScript-результаті"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "implements",
        L("What does `class A implements B` do at run time?", "Що робить `class A implements B` під час виконання?"),
        [
          L("Copies B's methods into A", "Копіює методи B до A"),
          L("Nothing", "Нічого"),
          L("Makes `instanceof B` work", "Змушує працювати `instanceof B`"),
          L("Registers A as a subclass of B", "Реєструє A як нащадка B"),
        ],
        "b",
        L("Nothing: it is only a compile-time check that A fits B", "Нічого: це лише перевірка під час компіляції, що A відповідає B"),
      ),
      q(
        "override",
        L("What does the `override` keyword (with `noImplicitOverride`) protect you from?", "Від чого захищає ключове слово `override` (з `noImplicitOverride`)?"),
        [
          L("Calling a base method", "Від виклику базового методу"),
          L("A renamed base method", "Від зміни імені в базовому класі"),
          L("Calling `super` twice", "Від подвійного виклику `super`"),
          L("Changing a field's type", "Від зміни типу поля"),
        ],
        "b",
        L("Overriding a method that was renamed or removed in the base class", "Від перевизначення методу, який у базовому класі перейменували чи вилучили"),
      ),
    ]),
  ],
};
