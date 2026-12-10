## Логічні оператори повертають значення, а не булеве

`a || b` дає перший **істинний** операнд, `a && b` — перший **хибний**, а якщо такого немає, останній. Обчислення зупиняється, щойно відповідь відома (**коротке замикання**).

```js
console.log("" || "guest");        // guest
console.log("Ann" && "logged in"); // logged in
console.log(0 && neverCalled());   // 0: the function isn't called
```

## ?? замість || для значень за замовчуванням

`||` замінює будь-яке хибне значення, зокрема цілком чинні `0` чи `""`. Оператор `??` замінює лише `null` та `undefined`.

```js
const settings = { volume: 0 };
console.log(settings.volume || 50);  // 50, a bug: 0 is a real setting
console.log(settings.volume ?? 50);  // 0
```

`??` не можна змішувати з `||` чи `&&` без дужок: це навмисна SyntaxError.

## Опціональний ланцюжок

```js
const user = { address: null };
console.log(user.address?.city);   // undefined instead of a TypeError
console.log(user.getName?.());     // undefined: calls only if it exists
console.log(user.tags?.[0]);       // undefined
```

Не ставте `?.` усюди. Якщо `user` мусить існувати, хай помилка станеться: тихий `undefined` ховає баги.

## Скорочені присвоєння

```js
let n = 10;
n += 5;        // 15
n ??= 1;       // assigns only if null/undefined
n ||= 1;       // assigns only if falsy
n &&= n * 2;   // assigns only if truthy
console.log(n);       // 30
console.log(2 ** 10); // 1024
console.log(-7 % 3);  // -1: the sign follows the left operand
```

## Інкремент: до чи після

`i++` повертає старе значення, `++i` — нове. Не вживайте їх усередині складних виразів.

## Пріоритет

Множення йде перед додаванням, порівняння — перед `&&`, `&&` — перед `||`. Якщо сумніваєтеся, додайте дужки: щоб прочитати ваш код, нікому не має бути потрібна таблиця.

## Побітові оператори

`&`, `|`, `^`, `~`, `<<`, `>>` працюють із 32-бітними цілими. Вони трапляються у прапорцях прав: `if (flags & CAN_EDIT)`.
