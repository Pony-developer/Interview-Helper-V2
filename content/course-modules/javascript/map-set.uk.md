## Map: словник із будь-якими ключами

```js
const stock = new Map([["tea", 5], ["coffee", 0]]);
stock.set("cocoa", 3);
console.log(stock.get("tea"), stock.has("milk"), stock.size); // 5 false 3
for (const [name, n] of stock) console.log(name, n);
```

| | Об'єкт | Map |
| --- | --- | --- |
| Ключі | рядки та символи | що завгодно, зокрема об'єкти |
| Порядок | спершу цілі числа | завжди порядок додавання |
| Розмір | `Object.keys(o).length` | `map.size` |
| Успадковані ключі | є (`toString`…) | немає |
| Часті додавання й видалення | повільніше | швидше |
| JSON | напряму | через `Object.fromEntries(map)` |

Об'єкт беріть для **запису** з відомими полями (`user.name`), а `Map` — для **словника**, ключі якого з'являються під час роботи. В об'єкті ключ `"__proto__"` від користувача — діра в безпеці, а в `Map` це просто ключ.

## Set: унікальні значення

```js
const seen = new Set([1, 2, 2, 3]);
console.log(seen.size, seen.has(2));   // 3 true
console.log([...new Set("hello")].join("")); // helo
const a = new Set([1, 2]), b = new Set([2, 3]);
console.log([...a].filter((x) => b.has(x))); // [ 2 ]
```

`set.has` працює за сталий час, а `array.includes` переглядає весь масив. У циклі на десять тисяч елементів це різниця між «миттєво» і «помітно». Нові рушії мають також `a.union(b)`, `a.intersection(b)` та `a.difference(b)`.

Обидві колекції порівнюють ключі як `===`, тільки `NaN` дорівнює собі.

## WeakMap і WeakSet

Ключі мають бути об'єктами, і тримаються вони **слабко**: коли на об'єкт більше ніщо не посилається, запис зникає, а пам'ять звільняється.

```js
const cache = new WeakMap();
function areaOf(shape) {
  if (!cache.has(shape)) cache.set(shape, shape.w * shape.h);
  return cache.get(shape);
}
console.log(areaOf({ w: 2, h: 3 })); // 6
```

Типове застосування: кеш результатів для об'єктів, приватні дані, дані при DOM-вузлах. Оскільки запис може зникнути будь-коли, немає ні `size`, ні обходу.
