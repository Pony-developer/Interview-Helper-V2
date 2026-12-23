import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const decoratorsMergingModule: ModuleDef = {
  slug: "decorators-merging",
  title: L("Decorators and declaration merging", "Декоратори та злиття оголошень"),
  slides: [
    lecture("decorators", L("Decorators: the standard ones and the legacy ones", "Декоратори: стандартні та застарілі")),
    lecture("declaration-merging", L("Declaration merging and module augmentation", "Злиття оголошень і доповнення модулів")),
    tsPractice({
      slug: "decorated-service",
      title: L("Practice: Logging, caching and retries with decorators", "Практика: Логування, кешування та повтори з декораторами"),
      starter: `type Method<This, Args extends unknown[], R> = (this: This, ...args: Args) => R;

const registry = new Map<string, Function>();

function service(name: string) {
  return function (target: Function, context: ClassDecoratorContext) {};
}

function log<This, Args extends unknown[], R>(method: Method<This, Args, R>, context: ClassMethodDecoratorContext<This, Method<This, Args, R>>) {
  return method;
}

function memoize<This extends object, Args extends unknown[], R>(method: Method<This, Args, R>, context: ClassMethodDecoratorContext<This, Method<This, Args, R>>) {
  return method;
}

function retry(times: number) {
  return function <This, Args extends unknown[], R>(
    method: Method<This, Args, Promise<R>>,
    context: ClassMethodDecoratorContext<This, Method<This, Args, Promise<R>>>,
  ) {
    return method;
  };
}

@service("pricing")
class PricingService {
  calls = 0;
  failuresLeft = 2;

  @log
  @memoize
  price(sku: string, qty: number): number {
    this.calls++;
    return qty * (sku === "PRO" ? 100 : 40);
  }

  @retry(2)
  async sync(): Promise<string> {
    if (this.failuresLeft > 0) {
      this.failuresLeft--;
      throw new Error("timeout");
    }
    return "synced";
  }
}

const svc = new PricingService();
console.log(svc.price("PRO", 2));
console.log(svc.price("PRO", 2));
console.log(svc.price("STD", 3), svc.calls);
const other = new PricingService();
other.price("PRO", 2);
console.log(other.calls);
console.log(await svc.sync());
const flaky = new PricingService();
flaky.failuresLeft = 5;
try {
  await flaky.sync();
} catch (error) {
  console.log("gave up:", (error as Error).message, flaky.failuresLeft);
}
console.log([...registry.keys()]);
`,
      solution: `type Method<This, Args extends unknown[], R> = (this: This, ...args: Args) => R;

const registry = new Map<string, Function>();

function service(name: string) {
  return function (target: Function, context: ClassDecoratorContext) {
    registry.set(name, target);
    console.log(\`registered \${String(context.name)} as "\${name}"\`);
  };
}

function log<This, Args extends unknown[], R>(method: Method<This, Args, R>, context: ClassMethodDecoratorContext<This, Method<This, Args, R>>) {
  const name = String(context.name);
  return function (this: This, ...args: Args): R {
    console.log(\`→ \${name}(\${args.join(", ")})\`);
    const result = method.call(this, ...args);
    console.log(\`← \${name} = \${result}\`);
    return result;
  };
}

function memoize<This extends object, Args extends unknown[], R>(method: Method<This, Args, R>, _context: ClassMethodDecoratorContext<This, Method<This, Args, R>>) {
  const caches = new WeakMap<This, Map<string, R>>();
  return function (this: This, ...args: Args): R {
    let cache = caches.get(this);
    if (!cache) caches.set(this, (cache = new Map()));
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, method.call(this, ...args));
    return cache.get(key)!;
  };
}

function retry(times: number) {
  return function <This, Args extends unknown[], R>(
    method: Method<This, Args, Promise<R>>,
    context: ClassMethodDecoratorContext<This, Method<This, Args, Promise<R>>>,
  ) {
    const name = String(context.name);
    return async function (this: This, ...args: Args): Promise<R> {
      for (let attempt = 0; ; attempt++) {
        try {
          return await method.call(this, ...args);
        } catch (error) {
          if (attempt >= times) throw error;
          const message = error instanceof Error ? error.message : String(error);
          console.log(\`\${name}: \${message}, retry \${attempt + 1} of \${times}\`);
        }
      }
    };
  };
}

@service("pricing")
class PricingService {
  calls = 0;
  failuresLeft = 2;

  @log
  @memoize
  price(sku: string, qty: number): number {
    this.calls++;
    return qty * (sku === "PRO" ? 100 : 40);
  }

  @retry(2)
  async sync(): Promise<string> {
    if (this.failuresLeft > 0) {
      this.failuresLeft--;
      throw new Error("timeout");
    }
    return "synced";
  }
}

const svc = new PricingService();
console.log(svc.price("PRO", 2));
console.log(svc.price("PRO", 2));
console.log(svc.price("STD", 3), svc.calls);
const other = new PricingService();
other.price("PRO", 2);
console.log(other.calls);
console.log(await svc.sync());
const flaky = new PricingService();
flaky.failuresLeft = 5;
try {
  await flaky.sync();
} catch (error) {
  console.log("gave up:", (error as Error).message, flaky.failuresLeft);
}
console.log([...registry.keys()]);
`,
      expectedOutput: "registered PricingService as \"pricing\"\n→ price(PRO, 2)\n← price = 200\n200\n→ price(PRO, 2)\n← price = 200\n200\n→ price(STD, 3)\n← price = 120\n120 2\n→ price(PRO, 2)\n← price = 200\n1\nsync: timeout, retry 1 of 2\nsync: timeout, retry 2 of 2\nsynced\nsync: timeout, retry 1 of 2\nsync: timeout, retry 2 of 2\ngave up: timeout 2\n[ 'pricing' ]\n",
    }),
    quiz("decorators-merging-quiz", L("Quiz: Decorators and declaration merging", "Квіз: Декоратори та злиття оголошень"), [
      q(
        "decorator-is",
        L("What is a decorator in TypeScript 5 (without `experimentalDecorators`)?", "Що таке декоратор у TypeScript 5 (без `experimentalDecorators`)?"),
        [
          L("A type-only annotation that is erased", "Анотація лише для типів, яку стирають"),
          L("A function that gets the value and a context", "Функція, що отримує значення й контекст"),
          L("A macro that rewrites the class at compile time", "Макрос, що переписує клас під час компіляції"),
          L("A special kind of interface", "Особливий різновид інтерфейсу"),
        ],
        "b",
        L("A function called with the decorated value and a context object; it may return a replacement", "Функція, яку викликають із задекорованим значенням і об'єктом контексту; вона може повернути заміну"),
      ),
      q(
        "order",
        L("A method has `@log` on the first line and `@memoize` on the second. Which wrapper ends up outermost?", "Метод має `@log` у першому рядку і `@memoize` у другому. Яка обгортка опиниться зовнішньою?"),
        [
          L("`@log`: decorators are applied bottom-up", "`@log`: декоратори застосовуються знизу вгору"),
          L("`@memoize`: decorators are applied top-down", "`@memoize`: декоратори застосовуються згори вниз"),
          L("Neither: only the last decorator is used", "Жодна: використовується лише останній декоратор"),
          L("It depends on the target in tsconfig", "Залежить від target у tsconfig"),
        ],
        "a",
        L("`@log`: decorators are applied bottom-up, so `@log` wraps what `@memoize` returned", "`@log`: декоратори застосовуються знизу вгору, тож `@log` обгортає те, що повернув `@memoize`"),
      ),
      q(
        "legacy",
        L("NestJS and Angular projects set `experimentalDecorators: true`. Why?", "Проєкти NestJS і Angular вмикають `experimentalDecorators: true`. Чому?"),
        [
          L("Standard decorators don't work on classes", "Стандартні декоратори не працюють на класах"),
          L("They were built on the older proposal", "Вони побудовані на старій пропозиції"),
          L("It makes the code faster", "Це робить код швидшим"),
          L("It's required for `@Injectable` to type-check", "Це потрібно, щоб `@Injectable` пройшов перевірку типів"),
        ],
        "b",
        L("They were built on the older proposal: parameter decorators and `emitDecoratorMetadata` exist only there", "Вони побудовані на старій пропозиції: декоратори параметрів і `emitDecoratorMetadata` є лише там"),
      ),
      q(
        "merge-what",
        L("Which declarations merge when they share a name in the same scope? Choose all that apply.", "Які оголошення зливаються, коли мають одне ім'я в одній області видимості? Оберіть усі."),
        [
          L("Two `interface` declarations", "Два оголошення `interface`"),
          L("A `namespace` and a `function`", "`namespace` і `function`"),
          L("Two `type` aliases", "Два псевдоніми `type`"),
          L("A `class` and an `interface`", "`class` та `interface`"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "augment",
        L("You add `declare module \"express\" { interface Request { user?: User } }` to a `.ts` file that has no `import` or `export`. Why might it not work?", "Ви додаєте `declare module \"express\" { interface Request { user?: User } }` у файл `.ts` без `import` і `export`. Чому це може не спрацювати?"),
        [
          L("`declare module` is only allowed in `.d.ts` files", "`declare module` дозволено лише у файлах `.d.ts`"),
          L("Without `export {}` it declares a new module", "Без `export {}` це оголошує новий модуль"),
          L("Interfaces of other packages can never be changed", "Інтерфейси інших пакетів не можна змінювати ніколи"),
          L("It needs `experimentalDecorators`", "Потрібен `experimentalDecorators`"),
        ],
        "b",
        L("In a script file it declares a new ambient module instead of augmenting the real one; add `export {}` or an import", "У файлі-скрипті це оголошує новий ambient-модуль замість доповнення справжнього; додайте `export {}` або імпорт"),
      ),
      q(
        "global",
        L("How do you add `appVersion: string` to `window` in a module file?", "Як додати `appVersion: string` до `window` у файлі-модулі?"),
        [
          L("`declare global { interface Window { appVersion: string } }`", "`declare global { interface Window { appVersion: string } }`"),
          L("`type Window = Window & { appVersion: string }`", "`type Window = Window & { appVersion: string }`"),
          L("`window.appVersion = \"\" as any` is the only way", "`window.appVersion = \"\" as any` — єдиний спосіб"),
          L("`interface Window extends Global { appVersion: string }`", "`interface Window extends Global { appVersion: string }`"),
        ],
        "a",
      ),
    ]),
  ],
};
