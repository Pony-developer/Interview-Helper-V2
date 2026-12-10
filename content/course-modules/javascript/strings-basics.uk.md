Рядки — це **незмінні** послідовності символів. Одинарні й подвійні лапки рівноцінні, а зворотні додають дві можливості: кілька рядків тексту і `${вираз}`.

```js
const item = "tea";
const price = 40;
console.log(`Two cups of ${item}: ${price * 2}`); // Two cups of tea: 80
```

## Читання символів

```js
const s = "JavaScript";
console.log(s.length);   // 10
console.log(s[0]);       // J
console.log(s.at(-1));   // t: negative indexes count from the end
console.log(s[99]);      // undefined
```

## Методи, які варто пам'ятати

| Мета | Метод | Приклад → результат |
| --- | --- | --- |
| Знайти | `includes`, `startsWith`, `endsWith`, `indexOf` | `"abc".indexOf("c")` → `2`, або `-1`, якщо немає |
| Вирізати | `slice(from, to)` | `"abcdef".slice(1, -1)` → `"bcde"` |
| Замінити | `replace` (перше), `replaceAll` | `"a-a".replaceAll("a", "b")` → `"b-b"` |
| Обрізати пробіли | `trim`, `trimStart`, `trimEnd` | `" x ".trim()` → `"x"` |
| Регістр | `toUpperCase`, `toLowerCase` | |
| Доповнити | `padStart`, `padEnd` | `"7".padStart(3, "0")` → `"007"` |
| Повторити | `repeat` | `"ab".repeat(2)` → `"abab"` |
| Розбити | `split` → масив, назад `join` | `"a,b".split(",")` → `["a", "b"]` |

Надавайте перевагу `slice`, а не `substring` чи `substr`: у нього найпередбачуваніші правила, а від'ємні числа рахуються від кінця.

## Ланцюжки

Кожен метод повертає новий рядок, тож виклики можна з'єднувати:

```js
const title = "  the QUICK fox ";
const neat = title.trim().toLowerCase().split(" ")
  .map((w) => w[0].toUpperCase() + w.slice(1))
  .join(" ");
console.log(neat); // The Quick Fox
```

## Побудова довгих рядків

Замість тисяч склеювань через `+=` краще зібрати шматки в масив і викликати `join`. Рушії добре оптимізують `+=`, тож ідеться радше про читабельність.
