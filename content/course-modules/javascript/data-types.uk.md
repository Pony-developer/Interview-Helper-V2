Кожне значення в JavaScript належить до одного з восьми типів. Сім із них **примітивні**, один — ні.

| Тип | Приклади | `typeof` |
| --- | --- | --- |
| Number | `42`, `3.14`, `NaN`, `Infinity` | `"number"` |
| BigInt | `10n` | `"bigint"` |
| String | `"hi"`, `'hi'` | `"string"` |
| Boolean | `true`, `false` | `"boolean"` |
| Undefined | `undefined` | `"undefined"` |
| Null | `null` | `"object"` (історична помилка) |
| Symbol | `Symbol("id")` | `"symbol"` |
| Object | `{}`, `[]`, функції, дати | `"object"` або `"function"` |

## Тип має значення, а не змінна

JavaScript — мова з **динамічною типізацією**: сама змінна типу не має, його має значення в ній.

```js
let x = 5;
console.log(typeof x); // number
x = "five";
console.log(typeof x); // string
```

## Примітиви незмінні

Примітив не можна змінити, лише замінити. Методи рядків завжди повертають новий рядок:

```js
const word = "java";
word.toUpperCase();
console.log(word); // java: the result was thrown away
```

Звідки ж у примітива методи? На крапці рушій загортає його в тимчасовий об'єкт (`String`, `Number`…), викликає метод і викидає обгортку. Не створюйте такі обгортки самі: `new Boolean(false)` — це об'єкт, а отже, істинне значення.

## undefined і null

- `undefined` означає «ніхто цього не задав»: оголошена змінна без значення, відсутня властивість чи аргумент, функція без `return`.
- `null` означає «навмисно порожньо»: його присвоюєте ви самі.

## Надійні перевірки типу

```js
console.log(typeof null);            // object
console.log(Array.isArray([1]));     // true
console.log(Number.isInteger(5.0));  // true
const isObject = (v) => typeof v === "object" && v !== null;
```

`typeof` для ніколи не оголошеного імені повертає `"undefined"`, а не кидає помилку, тож ним зручно перевіряти можливості середовища: `typeof window !== "undefined"`.
