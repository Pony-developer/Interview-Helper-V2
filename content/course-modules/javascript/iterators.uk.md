`for...of`, spread, деструктуризація, `Array.from`, `new Map(...)` і `Promise.all` працюють із масивами, рядками, Map, Set та багато чим іще. Усі вони спираються на одну угоду — **протокол ітерації**.

- Об'єкт **ітерабельний**, якщо має метод `[Symbol.iterator]()`, що повертає ітератор.
- **Ітератор** має метод `next()`, який повертає `{ value, done }`.

```js
const it = ["a", "b"][Symbol.iterator]();
console.log(it.next()); // { value: 'a', done: false }
console.log(it.next()); // { value: 'b', done: false }
console.log(it.next()); // { value: undefined, done: true }
```

Саме це робить `for...of`: бере ітератор і викликає `next()`, доки не побачить `done`.

## Як зробити ітерабельним свій об'єкт

```js
const range = {
  from: 1,
  to: 4,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return {
      next: () => current <= last
        ? { value: current++, done: false }
        : { value: undefined, done: true },
    };
  },
};
console.log([...range], Math.max(...range)); // [ 1, 2, 3, 4 ] 4
```

## Лінивість

Ітератор обчислює значення **на вимогу**. Він може описати величезну чи нескінченну послідовність, не зберігаючи її. Тільки не розгортайте нескінченну: `[...infinite]` ніколи не завершиться.

## Ітерабельний чи масивоподібний?

| | Має | Приклад |
| --- | --- | --- |
| Ітерабельний | `Symbol.iterator` | `Map`, `Set`, рядок |
| Масивоподібний | індекси та `length` | `{ 0: "a", length: 1 }` |

Рядки, `arguments` і `NodeList` — і те, і те. `Array.from` приймає обидва й дає справжній масив. Звичайний об'єкт `{}` — ні те, ні те: беріть `Object.entries`.

## Методи ітераторів

У нових рушіях `map`, `filter`, `take`, `drop` і `toArray` є просто в ітераторів. На відміну від методів масиву, вони ліниві:

```js
const lazy = new Set([1, 2, 3, 4]).values().filter((n) => n % 2 === 0).map((n) => n * 10);
console.log([...lazy]); // [ 20, 40 ]
```
