Об'єкт — це набір властивостей: пар «ключ — значення».

```js
const size = "L";
const shirt = {
  color: "blue",
  size,                       // shorthand for size: size
  "fabric type": "cotton",    // quotes for unusual keys
  [`price_${size}`]: 500,     // computed key
  describe() {                // method
    return `${this.color} ${this.size}`;
  },
};
console.log(shirt.color, shirt["fabric type"], shirt.price_L); // blue cotton 500
console.log(shirt.describe()); // blue L
```

Крапку вживайте, коли знаєте ім'я, а квадратні дужки — коли ім'я у змінній: `shirt[key]`.

## Ключі — рядки або символи

Будь-який інший ключ перетворюється на рядок. Тому в об'єкті не можна взяти ключем інший об'єкт (у `Map` можна):

```js
const o = {};
o[1] = "one";
o[{}] = "oops";
console.log(Object.keys(o)); // [ '1', '[object Object]' ]
```

## Чи існує властивість?

```js
const user = { name: undefined };
console.log("name" in user);               // true
console.log(Object.hasOwn(user, "name"));  // true, ignores inherited ones
console.log(user.name === undefined);      // true, though the key exists
delete user.name;
console.log("name" in user);               // false
```

## Обхід об'єкта

```js
const prices = { tea: 40, coffee: 55 };
const doubled = Object.fromEntries(
  Object.entries(prices).map(([k, v]) => [k, v * 2]),
);
console.log(doubled); // { tea: 80, coffee: 110 }
```

`Object.keys`, `values` та `entries` повертають масиви за власними перелічуваними рядковими ключами.

## Порядок ключів

Спершу йдуть ключі, схожі на цілі числа, за зростанням; далі решта рядків у порядку додавання. Тож `{ b: 1, 2: 1, 1: 1 }` обходиться як `1, 2, b`. Якщо порядок важливий, беріть масив або `Map`.
