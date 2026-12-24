Функція в JavaScript — це об'єкт, який можна викликати. Отже, вона має властивості, її можна передати, зберегти в `Map` і навіть доповнити власними полями.

## name і length

```js
const sum = (a, b) => a + b;
const api = { load() {}, save: function () {} };
console.log(sum.name, api.load.name, api.save.name); // sum load save
console.log(sum.length);                             // 2
console.log(((a, b = 1, ...rest) => {}).length);     // 1
```

- `name` рушій бере з місця, де функцію присвоєно. Саме це ім'я ви бачите у стеку помилки.
- `length` — кількість параметрів **до** першого зі значенням за замовчуванням чи залишкового. На ньому тримається каррінг, а Express за чотирма параметрами впізнає обробник помилок.

## Власні властивості

```js
function track() {
  track.calls = (track.calls ?? 0) + 1;
}
track();
track();
console.log(track.calls); // 2
```

Властивість — **не змінна**: `track.calls` і локальна `calls` ніяк не пов'язані. Порівняно із замиканням різниця в доступі: властивість видно й змінити можна ззовні, а змінну в замиканні — лише зсередини.

Так працюють бібліотеки, у яких головна функція має додаткові методи: `$()` і `$.ajax()`, `test()` і `test.each()`.

## Іменований функціональний вираз

```js
const factorial = function fact(n) {
  return n <= 1 ? 1 : n * fact(n - 1);
};
console.log(factorial(5));  // 120
console.log(typeof fact);   // undefined here: the name lives only inside
```

Навіщо внутрішнє ім'я, коли є `factorial`? Бо зовнішню змінну можуть переписати:

```js
let hello = function (name) {
  return name ? `Hi, ${name}` : hello("guest");
};
const copy = hello;
hello = null;
try {
  copy();
} catch (e) {
  console.log(e.name);   // TypeError: hello is null
}

let safe = function inner(name) {
  return name ? `Hi, ${name}` : inner("guest");
};
const copy2 = safe;
safe = null;
console.log(copy2());    // Hi, guest
```

Внутрішнє ім'я не можна переприсвоїти й не видно зовні. А ще воно потрапляє у стек викликів замість `anonymous`.

В оголошенні (`function f() {}`) окремого внутрішнього імені немає: там одне ім'я на все.

Докладніше: [Об'єкт функції, NFE](https://uk.javascript.info/function-object).
