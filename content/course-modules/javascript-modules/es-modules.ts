import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const esModulesModule: ModuleDef = {
  slug: "es-modules",
  title: L("Modules", "Модулі"),
  slides: [
    lecture("import-export", L("import and export", "import та export")),
    lecture("module-systems", L("CommonJS, bundlers and packages", "CommonJS, збирачі та пакети")),
    jsPractice({
      slug: "module-loader",
      title: L("Practice: A tiny module loader", "Практика: Маленький завантажувач модулів"),
      starter: `function createRequire(files) {
  return function require(name) {
    const module = { exports: {} };
    files[name](module, module.exports, require);
    return module.exports;
  };
}

const req = createRequire({
  counter(module) {
    console.log("counter runs");
    let n = 0;
    module.exports = { next: () => ++n };
  },
  main(module, exports, require) {
    require("counter").next();
    exports.value = require("counter").next();
  },
  a(module, exports, require) {
    exports.early = 1;
    exports.seenByA = require("b").name;
    exports.late = 2;
  },
  b(module, exports, require) {
    const a = require("a");
    exports.name = "b";
    exports.sawLate = a.late;
    exports.sawEarly = a.early;
  },
});

console.log(req("main").value);
console.log(req("a"), req("b"));
try {
  req("nope");
} catch (e) {
  console.log(e.message);
}
`,
      solution: `function createRequire(files) {
  const cache = new Map();
  return function require(name) {
    if (cache.has(name)) return cache.get(name).exports;
    if (!Object.hasOwn(files, name)) throw new Error(\`Cannot find module '\${name}'\`);
    const module = { exports: {} };
    cache.set(name, module);
    files[name](module, module.exports, require);
    return module.exports;
  };
}

const req = createRequire({
  counter(module) {
    console.log("counter runs");
    let n = 0;
    module.exports = { next: () => ++n };
  },
  main(module, exports, require) {
    require("counter").next();
    exports.value = require("counter").next();
  },
  a(module, exports, require) {
    exports.early = 1;
    exports.seenByA = require("b").name;
    exports.late = 2;
  },
  b(module, exports, require) {
    const a = require("a");
    exports.name = "b";
    exports.sawLate = a.late;
    exports.sawEarly = a.early;
  },
});

console.log(req("main").value);
console.log(req("a"), req("b"));
try {
  req("nope");
} catch (e) {
  console.log(e.message);
}
`,
      expectedOutput: "counter runs\n2\n{ early: 1, seenByA: 'b', late: 2 } { name: 'b', sawLate: undefined, sawEarly: 1 }\nCannot find module 'nope'\n",
    }),
    quiz("modules-quiz", L("Quiz: Modules", "Квіз: Модулі"), [
      q(
        "once",
        L("Three files import the same module. How many times does its code run?", "Три файли імпортують той самий модуль. Скільки разів виконається його код?"),
        [
          L("Once per import of a different name", "По разу на кожне інше ім'я"),
          L("Never, until a function is called", "Жодного, доки не викличуть функцію"),
          L("Once", "Один раз"),
          L("Three times", "Тричі"),
        ],
        "c",
      ),
      q(
        "live-binding",
        L("A module has `export let n = 1; export const inc = () => { n++; };`. What does the importer see after `inc()`?", "Модуль містить `export let n = 1; export const inc = () => { n++; };`. Що побачить імпортер після `inc()`?"),
        [
          L("`undefined`", "`undefined`"),
          L("`n` is `2`: imports are live bindings", "`n` дорівнює `2`: імпорти — живі прив'язки"),
          L("`n` is still `1`: imports are copies", "`n` досі `1`: імпорти — копії"),
          L("A TypeError", "TypeError"),
        ],
        "b",
      ),
      q(
        "treeshake",
        L("Why does tree shaking work well with ES modules?", "Чому tree shaking добре працює з ES-модулями?"),
        [
          L("Imports and exports are static", "Імпорти й експорти статичні"),
          L("They are always minified", "Вони завжди мініфіковані"),
          L("ES modules are smaller", "ES-модулі менші"),
          L("Modules are loaded in parallel", "Модулі завантажуються паралельно"),
        ],
        "a",
        L("Imports and exports are static, so unused code is visible without running it", "Імпорти й експорти статичні, тож невжитий код видно без запуску"),
      ),
      q(
        "dynamic",
        L("What does `import(\"./chart.js\")` return?", "Що поверне `import(\"./chart.js\")`?"),
        [
          L("A promise of the module object", "Проміс об'єкта модуля"),
          L("`undefined`", "`undefined`"),
          L("The text of the file", "Текст файлу"),
          L("The default export", "Експорт за замовчуванням"),
        ],
        "a",
      ),
      q(
        "semver",
        L("Which version will NOT be installed for `^2.3.1`?", "Яка версія НЕ встановиться для `^2.3.1`?"),
        [
          L("`2.3.9`", "`2.3.9`"),
          L("`2.3.1`", "`2.3.1`"),
          L("`2.9.0`", "`2.9.0`"),
          L("`3.0.0`", "`3.0.0`"),
        ],
        "d",
      ),
      q(
        "lock",
        L("Why commit `package-lock.json`?", "Навіщо комітити `package-lock.json`?"),
        [
          L("It makes the bundle smaller", "Він зменшує збірку"),
          L("For identical versions", "Для однакових версій"),
          L("Git requires it", "Цього вимагає Git"),
          L("It contains your passwords", "Він містить ваші паролі"),
        ],
        "b",
        L("So that everyone and the CI install exactly the same versions", "Щоб усі й CI встановлювали однакові версії"),
      ),
      q(
        "assign-import",
        L("What happens if you write `import { x } from \"./m.js\"; x = 5;`?", "Що станеться, якщо написати `import { x } from \"./m.js\"; x = 5;`?"),
        [
          L("`x` changes only here", "`x` зміниться лише тут"),
          L("Nothing at all", "Зовсім нічого"),
          L("An error", "Помилка"),
          L("`x` changes in both files", "`x` зміниться в обох файлах"),
        ],
        "c",
        L("An error: imports are read-only for the importer", "Помилка: для імпортера імпорти лише для читання"),
      ),
    ]),
  ],
};
