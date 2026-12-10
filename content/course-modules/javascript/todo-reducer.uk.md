Напишіть чисту функцію `reducer(state, action)` для списку справ. Стан — масив `{ id, text, done }`.

- `add` із `text`: додати справу з `id`, на одиницю більшим за найбільший (1 для порожнього списку);
- `toggle` з `id`: перемкнути `done`;
- `remove` з `id`;
- `clearDone`: прибрати все виконане;
- будь-що інше: повернути **той самий** стан.

Ніколи не змінюйте стан. Якщо `toggle` чи `remove` не знайшли id, поверніть той самий масив. Незмінені справи мають лишитися тими самими об'єктами.

## Очікуваний вивід

```text
[
  { id: 1, text: 'Learn closures', done: true },
  { id: 2, text: 'Learn promises', done: false }
]
0 1 false true
true true
[ 1 ]
[ 'Learn promises' ]
```
