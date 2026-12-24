«Чи однакові ці два значення?» У JavaScript на це запитання є **чотири** відповіді. Розбіжності зводяться до трьох речей: перетворення типів, `NaN` та від'ємний нуль.

| | `==` | `===` | SameValueZero | `Object.is` |
| --- | --- | --- | --- | --- |
| `"1"` і `1` | `true` | `false` | `false` | `false` |
| `null` і `undefined` | `true` | `false` | `false` | `false` |
| `NaN` і `NaN` | `false` | `false` | **`true`** | **`true`** |
| `0` і `-0` | `true` | `true` | `true` | **`false`** |
| два різні `{}` | `false` | `false` | `false` | `false` |

SameValueZero — це назва зі специфікації. Функції з таким ім'ям немає, але ви користуєтеся нею щодня.

## Хто що вживає

| Алгоритм | Де працює |
| --- | --- |
| `===` | `switch`, `indexOf`, `lastIndexOf` |
| SameValueZero | `includes`, ключі `Map`, значення `Set`, `Map.groupBy` |
| `Object.is` | порівняння залежностей і стану в React, `Object.defineProperty` |

Звідси різниця між двома, здавалося б, однаковими перевірками:

```js
const list = [1, NaN, 3];
console.log(list.indexOf(NaN));       // -1
console.log(list.includes(NaN));      // true
console.log(new Set([NaN, NaN]).size); // 1
```

## switch не перетворює

```js
const input = "2";              // from a form
switch (input) {
  case 2: console.log("two"); break;
  default: console.log("other"); // other: "2" !== 2
}
```

## Ключі: Map проти об'єкта

Об'єкт перетворює ключ на рядок, `Map` — ні:

```js
const obj = {};
obj[1] = "number";
obj["1"] = "string";
console.log(Object.keys(obj).length);  // 1: overwritten

const map = new Map([[1, "number"], ["1", "string"]]);
console.log(map.size, map.get("1"));   // 2 string
```

Через це id із JSON (число) та id з адреси сторінки (рядок) збігаються в об'єкті, але не в `Map`. Зводьте ключі до одного типу, коли вносите їх.

## Від'ємний нуль

`-0` з'являється, коли округлюють малі від'ємні числа або множать на нуль: `Math.round(-0.2)`, `0 * -5`. Для `===` він такий самий нуль, тож бачать його лише там, де працює `Object.is`:

```js
console.log(-0 === 0, Object.is(-0, 0));  // true false
console.log(1 / -0);                      // -Infinity
console.log(String(-0), JSON.stringify(-0)); // 0 0
```

У тестах через це часом падає `expect(result).toBe(0)`. Додайте `+ 0`: `-0 + 0` дає `0`.

## Об'єкти за вмістом

Жоден із чотирьох не порівнює вміст. Варіанти:

- порівняти відоме поле: `a.id === b.id`;
- поверхнево порівняти ключі (так роблять бібліотеки стану);
- глибоко: функція на кшталт `isDeepStrictEqual` з `node:util` або власна (практика «Глибока рівність» є в курсі).

`JSON.stringify(a) === JSON.stringify(b)` залежить від порядку ключів і губить `undefined`, `Map` та дати. Годиться хіба для швидкої спроби.

## Що обрати

1. За замовчуванням `===`.
2. `x == null` — для «немає значення».
3. `Number.isNaN(x)` — для `NaN`.
4. `Object.is` — коли справді важливі `NaN` чи `-0`: у тестах, кешах, бібліотеках.
