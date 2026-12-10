## Символи

Символ — це унікальне значення, яке вживають як ключ властивості, що ні з чим не зіткнеться.

```js
const id = Symbol("id");
const user = { name: "Ann", [id]: 7 };
console.log(user[id]);                        // 7
console.log(Object.keys(user));               // [ 'name' ]: hidden
console.log(Symbol("id") === Symbol("id"));   // false: always unique
console.log(Symbol.for("x") === Symbol.for("x")); // true: global registry
```

Бібліотека може позначити ваш об'єкт своїм символом без ризику перезаписати ваші поля. Символи пропускають `for...in`, `Object.keys` і `JSON.stringify`, але вони не секретні: їх показує `Object.getOwnPropertySymbols`.

## Відомі символи

Вбудовані символи дають об'єкту змогу під'єднатися до мови:

| Символ | Що налаштовує |
| --- | --- |
| `Symbol.iterator` | `for...of` і spread |
| `Symbol.asyncIterator` | `for await...of` |
| `Symbol.toPrimitive` | перетворення на число чи рядок |
| `Symbol.hasInstance` | `instanceof` |
| `Symbol.toStringTag` | текст `Object.prototype.toString` |

## Як об'єкти стають примітивами

Коли операторові потрібен примітив, JavaScript звертається до об'єкта з **підказкою** (hint):

- `"string"`: шаблонні рядки, `String(obj)`, ключі властивостей;
- `"number"`: математика, `<` і `>`, `Number(obj)`;
- `"default"`: бінарний `+` і `==`.

Якщо є `obj[Symbol.toPrimitive](hint)`, викликається він. Інакше для `"string"` пробують `toString`, а тоді `valueOf`; для решти — `valueOf`, а тоді `toString`.

```js
const money = {
  amount: 50,
  currency: "UAH",
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? `${this.amount} ${this.currency}` : this.amount;
  },
};
console.log(`${money}`);  // 50 UAH
console.log(money + 10);  // 60
console.log(money > 40);  // true
```

Саме тому `new Date() - start` дає мілісекунди: дати стають числами. І тому `[] + []` — порожній рядок: обидва масиви стають `""`.
