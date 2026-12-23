import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const tsInterviewModule: ModuleDef = {
  slug: "ts-interview",
  title: L("The TypeScript interview", "Співбесіда з TypeScript"),
  slides: [
    lecture("ts-interview-questions", L("Typical questions and model answers", "Типові питання та зразкові відповіді")),
    lecture("ts-tricky-cases", L("Tricky cases interviewers like", "Підступні випадки, які люблять на співбесідах")),
    tsPractice({
      slug: "typed-emitter",
      title: L("Practice: A typed event emitter", "Практика: Типізований emitter подій"),
      starter: `type Listener<Args extends unknown[]> = (...args: Args) => void;

class Emitter<Events extends Record<string, unknown[]>> {
  on<E extends keyof Events>(event: E, listener: Listener<Events[E]>): () => void {
    return () => {};
  }

  once<E extends keyof Events>(event: E, listener: Listener<Events[E]>): () => void {
    return () => {};
  }

  emit<E extends keyof Events>(event: E, ...args: Events[E]): number {
    return 0;
  }

  listenerCount(event: keyof Events): number {
    return 0;
  }
}

type FormEvents = {
  change: [field: string, value: string];
  save: [];
  error: [error: Error];
};

const form = new Emitter<FormEvents>();
const offChange = form.on("change", (field, value) => console.log(\`change \${field}=\${value}\`));
form.once("save", () => console.log("saved once"));
form.on("error", (e) => console.log("error:", e.message));
form.on("save", () => {
  throw new Error("listener failed");
});
form.on("save", () => console.log("save listener after the failing one"));

console.log(form.emit("change", "name", "Contoso"));
console.log(form.emit("save"));
console.log(form.emit("save"));
offChange();
offChange();
console.log(form.emit("change", "name", "Fabrikam"), form.listenerCount("change"), form.listenerCount("save"));
`,
      solution: `type Listener<Args extends unknown[]> = (...args: Args) => void;

class Emitter<Events extends Record<string, unknown[]>> {
  #listeners = new Map<keyof Events, Set<Listener<any>>>();

  on<E extends keyof Events>(event: E, listener: Listener<Events[E]>): () => void {
    let set = this.#listeners.get(event);
    if (!set) this.#listeners.set(event, (set = new Set()));
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  }

  once<E extends keyof Events>(event: E, listener: Listener<Events[E]>): () => void {
    const off = this.on(event, ((...args: Events[E]) => {
      off();
      listener(...args);
    }) as Listener<Events[E]>);
    return off;
  }

  emit<E extends keyof Events>(event: E, ...args: Events[E]): number {
    const set = this.#listeners.get(event);
    if (!set) return 0;
    let called = 0;
    for (const listener of [...set]) {
      called++;
      try {
        listener(...args);
      } catch (error) {
        if (event === "error") throw error;
        this.emit("error" as E, ...([error] as unknown as Events[E]));
      }
    }
    return called;
  }

  listenerCount(event: keyof Events): number {
    return this.#listeners.get(event)?.size ?? 0;
  }
}

type FormEvents = {
  change: [field: string, value: string];
  save: [];
  error: [error: Error];
};

const form = new Emitter<FormEvents>();
const offChange = form.on("change", (field, value) => console.log(\`change \${field}=\${value}\`));
form.once("save", () => console.log("saved once"));
form.on("error", (e) => console.log("error:", e.message));
form.on("save", () => {
  throw new Error("listener failed");
});
form.on("save", () => console.log("save listener after the failing one"));

console.log(form.emit("change", "name", "Contoso"));
console.log(form.emit("save"));
console.log(form.emit("save"));
offChange();
offChange();
console.log(form.emit("change", "name", "Fabrikam"), form.listenerCount("change"), form.listenerCount("save"));
`,
      expectedOutput: "change name=Contoso\n1\nsaved once\nerror: listener failed\nsave listener after the failing one\n3\nerror: listener failed\nsave listener after the failing one\n2\n0 0 2\n",
    }),
    quiz("ts-interview-quiz", L("Quiz: The TypeScript interview", "Квіз: Співбесіда з TypeScript"), [
      q(
        "any-unknown-never",
        L("Which pairing is correct?", "Яка відповідність правильна?"),
        [
          L("`any`: checks off; `unknown`: must narrow; `never`: nothing", "`any`: перевірок немає; `unknown`: треба звузити; `never`: нічого"),
          L("`any` and `unknown` are aliases; `never` means `void`", "`any` і `unknown` — синоніми; `never` означає `void`"),
          L("`unknown`: checks off; `any`: must narrow; `never`: `null`", "`unknown`: перевірки вимкнено; `any`: треба звузити; `never`: `null`"),
          L("`never` is the top type, `unknown` the bottom type", "`never` — верхній тип, `unknown` — нижній"),
        ],
        "a",
        L("`any`: anything, checks off; `unknown`: anything, must narrow; `never`: nothing", "`any`: будь-що, перевірки вимкнено; `unknown`: будь-що, треба звузити; `never`: нічого"),
      ),
      q(
        "excess-variable",
        L("`type P = { x: number }`. Why is `const o = { x: 1, y: 2 }; const p: P = o;` allowed, while `const p: P = { x: 1, y: 2 }` is not?", "`type P = { x: number }`. Чому `const o = { x: 1, y: 2 }; const p: P = o;` дозволено, а `const p: P = { x: 1, y: 2 }` — ні?"),
        [
          L("Only fresh literals are checked", "Перевіряють лише свіжі літерали"),
          L("Variables are not type-checked", "Змінні не перевіряються на типи"),
          L("`const` disables checks", "`const` вимикає перевірки"),
          L("It's a compiler bug", "Це помилка компілятора"),
        ],
        "a",
        L("Excess property checks apply only to fresh object literals", "Перевірка зайвих властивостей діє лише для свіжих об'єктних літералів"),
      ),
      q(
        "array-covariance",
        L("`const dogs: Dog[] = []; const animals: Animal[] = dogs; animals.push(new Cat());` What does TypeScript say?", "`const dogs: Dog[] = []; const animals: Animal[] = dogs; animals.push(new Cat());` Що скаже TypeScript?"),
        [
          L("An error on the assignment", "Помилка на присвоєнні"),
          L("An error on `push`", "Помилка на `push`"),
          L("Nothing", "Нічого"),
          L("A run-time type error", "Помилку типу під час виконання"),
        ],
        "c",
        L("Nothing: arrays are treated as covariant, which is unsound here", "Нічого: масиви вважаються коваріантними, і тут це ненадійно"),
      ),
      q(
        "satisfies-vs-annotation",
        L("How does `const c = {...} satisfies Config` differ from `const c: Config = {...}`?", "Чим `const c = {...} satisfies Config` відрізняється від `const c: Config = {...}`?"),
        [
          L("No difference", "Нічим"),
          L("`satisfies` keeps the narrower type of `c`", "`satisfies` зберігає вужчий тип `c`"),
          L("`satisfies` checks at run time", "`satisfies` перевіряє під час виконання"),
          L("`satisfies` turns off excess property checks", "`satisfies` вимикає перевірку зайвих властивостей"),
        ],
        "b",
        L("`satisfies` checks against `Config` but keeps the narrower inferred type of `c`", "`satisfies` перевіряє на відповідність `Config`, але зберігає вужчий виведений тип `c`"),
      ),
      q(
        "readonly-deep",
        L("`const s: Readonly<{ tags: string[] }>`. Is `s.tags.push(\"x\")` allowed?", "`const s: Readonly<{ tags: string[] }>`. Чи дозволено `s.tags.push(\"x\")`?"),
        [
          L("No: `Readonly` is deep", "Ні: `Readonly` глибокий"),
          L("Yes", "Так"),
          L("Only in non-strict mode", "Лише в нестрогому режимі"),
          L("It throws at run time", "Під час виконання кине виняток"),
        ],
        "b",
        L("Yes: `Readonly` is shallow, only `s.tags = …` is forbidden", "Так: `Readonly` поверхневий, заборонено лише `s.tags = …`"),
      ),
      q(
        "method-bivariance",
        L("With `strictFunctionTypes`, which are checked strictly (contravariantly) for parameters?", "Що зі `strictFunctionTypes` перевіряється строго (контраваріантно) за параметрами?"),
        [
          L("Both function-type properties and methods", "І властивості з функціональним типом, і методи"),
          L("Function-type properties, not methods", "Властивості-функції, але не методи"),
          L("Only methods", "Лише методи"),
          L("Neither", "Ні те, ні інше"),
        ],
        "b",
        L("Function-type properties (`f: (x: T) => void`), but not method syntax (`f(x: T): void`)", "Властивості з функціональним типом (`f: (x: T) => void`), але не синтаксис методу (`f(x: T): void`)"),
      ),
    ]),
  ],
};
