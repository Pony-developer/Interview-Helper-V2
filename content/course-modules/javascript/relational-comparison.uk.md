`<`, `>`, `<=` і `>=` мають власний алгоритм, **інший, ніж у `==`**. Саме тому `null >= 0` істинне, а `null == 0` — хибне.

## Алгоритм a < b

1. Обидва боки стають примітивами (об'єкт спершу питають `valueOf`, потім `toString`).
2. Якщо **обидва** — рядки, вони порівнюються посимвольно.
3. Інакше обидва стають числами.
4. Якщо хоч один став `NaN`, відповідь `false`.

Винятку для `null` та `undefined` тут немає: вони йдуть за загальною таблицею, `0` і `NaN`.

```js
console.log("2" > 1);          // true   2 > 1
console.log("2" > "12");       // true   strings: "2" is after "1"
console.log("2" > 12);         // false  2 > 12
console.log(true > false);     // true   1 > 0
console.log("a" < 5, "a" > 5); // false false: "a" is NaN
console.log([2] > 1);          // true   "2" -> 2
console.log([1, 2] > 1);       // false  "1,2" -> NaN
```

## Рядки: символ за символом

Порівнюються коди символів, від першого до першої відмінності. Якщо один рядок закінчився раніше, він менший.

```js
console.log("ant" < "bee");      // true
console.log("bee" < "been");     // true: the shorter one is less
console.log("Z" < "a");          // true: capitals come first
console.log("10" < "9");         // true: "1" < "9"
console.log("є" > "я");          // true: not the alphabet!
console.log("є".localeCompare("я", "uk") < 0); // true: the alphabet
```

Звідси два правила: числа з форми перетворюйте **до** порівняння, а слова для людей сортуйте через `localeCompare` або `Intl.Collator`. Виняток — дати у форматі ISO: `"2026-02-01" < "2026-11-30"` порівнюється правильно, бо всі частини мають сталу довжину.

## null і undefined

| Вираз | Результат | Чому |
| --- | --- | --- |
| `null > 0` | `false` | `0 > 0` |
| `null >= 0` | `true` | `0 >= 0` |
| `null == 0` | `false` | у `==` для `null` власне правило |
| `undefined > 0` | `false` | `NaN` |
| `undefined >= 0` | `false` | `NaN` |
| `undefined == 0` | `false` | власне правило |
| `undefined == undefined` | `true` | однаковий тип |
| `undefined >= undefined` | `false` | `NaN >= NaN` |

Отже, `>=` не означає «`>` або `==`». Це окремий оператор: `a >= b` питає, чи **не** `a < b`, а якщо десь `NaN`, відповідає `false`.

Те саме видно на датах:

```js
const a = new Date(0);
const b = new Date(0);
console.log(a <= b, a >= b, a == b); // true true false
```

Перші два порівнюють числа, третій — посилання.

## NaN ламає логіку «навпаки»

```js
const age = Number("abc");
console.log(age < 18, age >= 18);  // false false
if (!(age < 18)) console.log("adult?!"); // printed
```

Для `NaN` заперечення `!(a < b)` — не те саме, що `a >= b`. Спершу перевірте, що число справді число, і лише тоді порівнюйте.

## Ланцюжків не існує

```js
console.log(1 < 2 < 3);  // true:  true < 3  -> 1 < 3
console.log(3 > 2 > 1);  // false: true > 1  -> 1 > 1
console.log(5 < 1 < 3);  // true:  false < 3 -> 0 < 3
```

Пишіть `a < x && x < b`.

## Порівняння з undefined у даних

Пропущене поле не дає помилки, а тихо випадає з обох гілок:

```js
const items = [{ price: 5 }, {}, { price: null }];
console.log(items.filter((i) => i.price < 10).length);  // 2: null is 0
console.log(items.filter((i) => i.price >= 10).length); // 0
```

Товар без ціни не потрапив нікуди, а товар із `null` став безкоштовним. Перевіряйте наявність явно: `i.price != null && i.price < 10`.

Докладніше: [Оператори порівняння](https://uk.javascript.info/comparison).
