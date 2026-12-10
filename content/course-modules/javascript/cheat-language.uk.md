Тримайте цю сторінку відкритою, коли розв'язуєте задачі. Усе тут докладно пояснено в модулях.

## Масиви

| Хочу | Пишу |
| --- | --- |
| останній елемент | `a.at(-1)` |
| копію | `[...a]` |
| унікальні значення | `[...new Set(a)]` |
| суму | `a.reduce((s, x) => s + x, 0)` |
| найбільше | `Math.max(...a)` |
| числа від 0 до n − 1 | `Array.from({ length: n }, (_, i) => i)` |
| відсортувати числа | `a.toSorted((x, y) => x - y)` |
| відсортувати за полем | `a.toSorted((x, y) => x.name.localeCompare(y.name))` |
| прибрати значення | `a.filter((x) => x !== value)` |
| вставити на позицію i | `a.toSpliced(i, 0, x)` |
| згрупувати | `Object.groupBy(a, (x) => x.type)` |
| розгорнути | `a.flat(Infinity)` |

## Об'єкти

| Хочу | Пишу |
| --- | --- |
| поверхневу копію | `{ ...o }` |
| глибоку копію | `structuredClone(o)` |
| без одного поля | `const { secret, ...rest } = o` |
| чи є ключ | `Object.hasOwn(o, "key")` |
| обійти | `for (const [k, v] of Object.entries(o))` |
| змінити всі значення | `Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]))` |
| безпечний доступ | `o?.a?.b ?? "default"` |
| чи порожній | `Object.keys(o).length === 0` |

## Рядки

| Хочу | Пишу |
| --- | --- |
| з великої літери | `s[0].toUpperCase() + s.slice(1)` |
| перевернути | `[...s].reverse().join("")` |
| доповнити нулями | `String(n).padStart(2, "0")` |
| порахувати входження | `s.split("a").length - 1` |
| розбити на слова | `s.trim().split(/\s+/)` |

## Перетворення і перевірки

| Хочу | Пишу |
| --- | --- |
| рядок → число | `Number(s)`, `parseInt(s, 10)` |
| два знаки після коми | `n.toFixed(2)` (рядок!) |
| чи це `NaN` | `Number.isNaN(x)` |
| чи це масив | `Array.isArray(x)` |
| ні `null`, ні `undefined` | `x != null` |
| випадкове ціле | `Math.floor(Math.random() * n)` |

```js
// three lines that save the most time
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const sample = (list) => list[Math.floor(Math.random() * list.length)];
```
