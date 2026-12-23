import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const jsPatternsModule: ModuleDef = {
  slug: "js-patterns",
  title: L("Design patterns in JavaScript", "Патерни проєктування в JavaScript"),
  slides: [
    lecture("patterns-structure", L("Factory, singleton, adapter, strategy", "Фабрика, одинак, адаптер, стратегія")),
    lecture("patterns-behavior", L("Observer, command, middleware, store", "Спостерігач, команда, middleware, сховище")),
    jsPractice({
      slug: "undo-redo",
      title: L("Practice: Undo and redo", "Практика: Скасувати й повторити"),
      starter: `function createHistory() {
  return {
    run(command) {
      command.do();
    },
    undo() {
      return false;
    },
    redo() {
      return false;
    },
  };
}

let text = "";
const type = (s) => ({
  do: () => (text += s),
  undo: () => (text = text.slice(0, -s.length)),
});
const history = createHistory();

history.run(type("Hello"));
history.run(type(", world"));
console.log(text);
console.log(history.undo(), text);
console.log(history.redo(), text);
history.undo();
history.run(type("!"));
console.log(text, history.redo());
try {
  history.run({ do: () => { throw new Error("boom"); }, undo: () => console.log("must not run") });
} catch (e) {
  console.log(e.message);
}
console.log(history.undo(), history.undo(), history.undo(), JSON.stringify(text));
`,
      solution: `function createHistory() {
  const done = [];
  let undone = [];
  return {
    run(command) {
      command.do();
      done.push(command);
      undone = [];
    },
    undo() {
      const command = done.pop();
      if (!command) return false;
      command.undo();
      undone.push(command);
      return true;
    },
    redo() {
      const command = undone.pop();
      if (!command) return false;
      command.do();
      done.push(command);
      return true;
    },
  };
}

let text = "";
const type = (s) => ({
  do: () => (text += s),
  undo: () => (text = text.slice(0, -s.length)),
});
const history = createHistory();

history.run(type("Hello"));
history.run(type(", world"));
console.log(text);
console.log(history.undo(), text);
console.log(history.redo(), text);
history.undo();
history.run(type("!"));
console.log(text, history.redo());
try {
  history.run({ do: () => { throw new Error("boom"); }, undo: () => console.log("must not run") });
} catch (e) {
  console.log(e.message);
}
console.log(history.undo(), history.undo(), history.undo(), JSON.stringify(text));
`,
      expectedOutput: "Hello, world\ntrue Hello\ntrue Hello, world\nHello! false\nboom\ntrue true false \"\"\n",
    }),
    jsPractice({
      slug: "middleware",
      title: L("Practice: A chain of middleware", "Практика: Ланцюжок middleware"),
      starter: `function createApp() {
  const handlers = [];
  return {
    use(handler) {
      handlers.push(handler);
      return this;
    },
    async run(ctx) {
      for (const handler of handlers) await handler(ctx, async () => {});
      return ctx;
    },
  };
}

const app = createApp()
  .use(async (ctx, next) => {
    console.log("in 1");
    await next();
    console.log("out 1", ctx.status);
  })
  .use(async (ctx, next) => {
    if (!ctx.user) {
      ctx.status = 401;
      return;
    }
    await next();
  })
  .use(async (ctx) => {
    await new Promise((r) => setTimeout(r, 5));
    ctx.status = 200;
  });

await app.run({});
console.log(await app.run({ user: "Ann" }));
try {
  await createApp().use(async (ctx, next) => { await next(); await next(); }).run({});
} catch (e) {
  console.log(e.message);
}
`,
      solution: `function createApp() {
  const handlers = [];
  return {
    use(handler) {
      handlers.push(handler);
      return this;
    },
    async run(ctx) {
      async function dispatch(i) {
        if (i === handlers.length) return;
        let called = false;
        await handlers[i](ctx, async () => {
          if (called) throw new Error("next called twice");
          called = true;
          await dispatch(i + 1);
        });
      }
      await dispatch(0);
      return ctx;
    },
  };
}

const app = createApp()
  .use(async (ctx, next) => {
    console.log("in 1");
    await next();
    console.log("out 1", ctx.status);
  })
  .use(async (ctx, next) => {
    if (!ctx.user) {
      ctx.status = 401;
      return;
    }
    await next();
  })
  .use(async (ctx) => {
    await new Promise((r) => setTimeout(r, 5));
    ctx.status = 200;
  });

await app.run({});
console.log(await app.run({ user: "Ann" }));
try {
  await createApp().use(async (ctx, next) => { await next(); await next(); }).run({});
} catch (e) {
  console.log(e.message);
}
`,
      expectedOutput: "in 1\nout 1 401\nin 1\nout 1 200\n{ user: 'Ann', status: 200 }\nnext called twice\n",
    }),
    quiz("patterns-quiz", L("Quiz: Design patterns", "Квіз: Патерни проєктування"), [
      q(
        "strategy",
        L("A function has a chain of ten `if (type === ...)`, each with its own formula. Which pattern helps?", "У функції ланцюжок із десяти `if (type === ...)`, у кожному своя формула. Який патерн допоможе?"),
        [
          L("Strategy", "Стратегія"),
          L("Facade", "Фасад"),
          L("Observer", "Спостерігач"),
          L("Singleton", "Одинак"),
        ],
        "a",
        L("Strategy: an object of functions by type", "Стратегія: об'єкт функцій за типом"),
      ),
      q(
        "observer",
        L("Which pattern are DOM events built on?", "На якому патерні побудовано події DOM?"),
        [
          L("Command", "Команда"),
          L("Adapter", "Адаптер"),
          L("Observer", "Спостерігач"),
          L("Factory", "Фабрика"),
        ],
        "c",
      ),
      q(
        "module-singleton",
        L("Why is an ES module a natural singleton?", "Чому ES-модуль — природний одинак?"),
        [
          L("It is created with `new`", "Його створюють через `new`"),
          L("It is always frozen", "Він завжди заморожений"),
          L("It can't export functions", "Він не може експортувати функції"),
          L("It runs only once", "Він виконується лише раз"),
        ],
        "d",
        L("It runs once, and all importers share its state", "Він виконується один раз, і всі імпортери ділять його стан"),
      ),
      q(
        "command",
        L("Which pattern is \"undo\" usually built on?", "На якому патерні зазвичай будують «скасувати»?"),
        [
          L("Proxy", "Замісник (Proxy)"),
          L("Command", "Команда"),
          L("Strategy", "Стратегія"),
          L("Decorator", "Декоратор"),
        ],
        "b",
      ),
      q(
        "middleware",
        L("What happens if a middleware doesn't call `next()`?", "Що станеться, якщо middleware не викличе `next()`?"),
        [
          L("They run in parallel", "Вони виконаються паралельно"),
          L("Nothing changes", "Нічого не зміниться"),
          L("An error is thrown", "Буде кинуто помилку"),
          L("The following handlers don't run", "Наступні обробники не виконаються"),
        ],
        "d",
      ),
      q(
        "di",
        L("What does dependency injection give you above all?", "Що насамперед дає впровадження залежностей?"),
        [
          L("Less memory use", "Менше пам'яті"),
          L("Faster code", "Швидший код"),
          L("Easy test fakes", "Прості підробки"),
          L("Automatic types", "Автоматичні типи"),
        ],
        "c",
        L("Real services are easily replaced with fakes in tests", "Справжні сервіси легко замінити підробками в тестах"),
      ),
    ]),
  ],
};
