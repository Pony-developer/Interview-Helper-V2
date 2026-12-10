Усі звичайні числа — 64-бітні з рухомою комою (IEEE 754). Окремого цілого типу немає.

## Чому 0.1 + 0.2 не дорівнює 0.3

```js
console.log(0.1 + 0.2);          // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);  // false
```

У двійковій системі 0.1 — нескінченний дріб, як 1/3 у десятковій, тому зберігається округленим. Є два способи з цим жити:

```js
const same = (a, b) => Math.abs(a - b) < Number.EPSILON;
console.log(same(0.1 + 0.2, 0.3));  // true
const priceInCents = 1999;          // money: count whole cents
```

## Особливі значення

- `NaN` («не число») — результат невдалої математики: `Number("abc")`. Це єдине значення, не рівне самому собі, тож перевіряйте його через `Number.isNaN(x)`.
- `Infinity` дає вираз `1 / 0`. Ділення на нуль не кидає помилки.
- `-0` існує; `0 === -0` істинне, і розрізнити їх може лише `Object.is(0, -0)`.

## Безпечні цілі числа

Цілі точні лише до `Number.MAX_SAFE_INTEGER` (2⁵³ − 1). Далі потрібен BigInt:

```js
console.log(9007199254740991 + 2);    // 9007199254740992 (wrong)
console.log(9007199254740991n + 2n);  // 9007199254740993n
```

BigInt не можна змішувати з числами в арифметиці: `1n + 1` кидає TypeError. Великі ідентифікатори з бази передавайте рядками, бо `JSON.parse` їх округлить.

## Розбір і округлення

```js
console.log(Number("12px"), parseInt("12px", 10)); // NaN 12
console.log(Number(""));                 // 0, a frequent surprise
console.log((2.345).toFixed(1));         // "2.3": a string!
console.log(Math.trunc(-4.7), Math.floor(-4.7)); // -4 -5
console.log(Math.round(2.5), Math.round(-2.5));  // 3 -2
console.log(1_000_000);                  // 1000000
```

Випадкове ціле від `min` до `max` включно:

```js
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
```

`Math.random` передбачуваний, тому для паролів і токенів беріть `crypto.getRandomValues` або `crypto.randomUUID`.
