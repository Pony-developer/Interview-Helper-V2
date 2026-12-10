## Сортування за замовчуванням — алфавітне

Без функції порівняння `sort` перетворює елементи на рядки:

```js
console.log([10, 9, 1].sort());                // [ 1, 10, 9 ]
console.log([10, 9, 1].sort((a, b) => a - b)); // [ 1, 9, 10 ]
```

Функція порівняння повертає **від'ємне** число, коли першим іде `a`, **додатне** — коли `b`, і **нуль**, коли порядок неважливий. Повертати булеве (`a > b`) — помилка.

```js
const people = [
  { name: "Ira", age: 30 },
  { name: "Ann", age: 25 },
  { name: "Bob", age: 30 },
];
people.sort((a, b) => b.age - a.age || a.name.localeCompare(b.name));
console.log(people.map((p) => p.name)); // [ 'Bob', 'Ira', 'Ann' ]
```

`||` додає другий критерій: якщо вік однаковий (0), порівнюємо імена. Сортування **стабільне**: рівні елементи зберігають порядок.

## Змінює чи ні?

| Змінює масив | Повертає новий |
| --- | --- |
| `sort` | `toSorted` |
| `reverse` | `toReversed` |
| `splice` | `toSpliced` |
| `arr[i] = x` | `with(i, x)` |
| `push` | `[...arr, x]` |
| `fill`, `copyWithin` | |

```js
const scores = [3, 1, 2];
const sorted = scores.toSorted((a, b) => a - b);
console.log(scores, sorted);       // [ 3, 1, 2 ] [ 1, 2, 3 ]
console.log(scores.with(0, 99));   // [ 99, 1, 2 ]
```

Зміна на місці шкодить, коли той самий масив тримає хтось іще: це параметр вашої функції або стан у React. Сортування props на місці — класичний баг React.

## Корисні прийоми

```js
const nums = [3, 1, 3, 2];
console.log([...new Set(nums)]);  // [ 3, 1, 2 ] unique values
console.log(Math.max(...nums));   // 3
console.log([[1], [2, [3]]].flat(Infinity)); // [ 1, 2, 3 ]
const i = nums.indexOf(1);
if (i !== -1) nums.splice(i, 1);  // remove one value
console.log(nums);                // [ 3, 3, 2 ]
```

`Math.max(...hugeArray)` може переповнити стек приблизно на сотні тисяч елементів; там беріть `reduce`.
