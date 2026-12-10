На співбесідах люблять питати «що з'явилося в ES6?». Ось мапа; про кожну тему в курсі є окрема лекція.

## ES2015 (ES6): велике оновлення

`let`/`const`, стрілкові функції, класи, шаблонні рядки, деструктуризація, параметри за замовчуванням і залишкові, spread, модулі, проміси, `Map`/`Set`/`WeakMap`, символи, ітератори й генератори, `Proxy`/`Reflect`, типізовані масиви.

## Далі щороку потроху

| Рік | Головне |
| --- | --- |
| 2016 | `**`, `array.includes` |
| 2017 | `async`/`await`, `Object.entries`/`values`, `padStart` |
| 2018 | rest/spread для об'єктів, `for await`, `finally`, іменовані групи, перевірка назад у регулярних виразах |
| 2019 | `flat`/`flatMap`, `Object.fromEntries`, `catch` без параметра, стабільний `sort` |
| 2020 | `?.`, `??`, `BigInt`, `Promise.allSettled`, динамічний `import()`, `globalThis`, `matchAll` |

## Старе й нове поруч

```js
// ES5
var self = this;
var names = users.filter(function (u) { return u.age > 18; })
  .map(function (u) { return u.name; });
var city = user && user.address && user.address.city || "unknown";

// today
const names2 = users.filter((u) => u.age > 18).map((u) => u.name);
const city2 = user?.address?.city ?? "unknown";
```

Зауважте: останні два рядки не цілком рівні. `||` замінив би ще й порожній рядок.

## Як можливість потрапляє в мову

Пропозиції TC39 проходять стадії: 0 (ідея), 1 (обговорення), 2 (чернетка), 2.7 (специфікація готова), 3 (впроваджують браузери), 4 (завершено). Стадію 3 можна вживати з транспілятором; стадії 1 і 2 ще можуть змінитися або зникнути.
