## eval і new Function

Обидва перетворюють рядок на код, що виконується:

```js
const add = new Function("a", "b", "return a + b");
console.log(add(2, 3)); // 5
```

`eval` бачить локальні змінні, а `new Function` — лише глобальні. У коді застосунку не потрібні ні той, ні той:

- **безпека**: рядок, що надійшов від користувача, виконується з усіма вашими правами;
- **швидкість**: рушій не може оптимізувати код, якого не бачить;
- **CSP**: пристойна Content Security Policy забороняє обидва.

Шаблонізатори й онлайн-редактори коду вживають `new Function` свідомо. Передати в `setTimeout` *рядок* — теж прихований `eval`.

## globalThis

Єдине ім'я глобального об'єкта скрізь: `window` на сторінці, `self` у воркері, `global` у Node. Ним зручно перевіряти можливості: `if (!globalThis.structuredClone) { /* поліфіл */ }`.

## Зазирнути в об'єкт

| Інструмент | Що показує |
| --- | --- |
| `Object.keys` | власні, перелічувані, рядкові |
| `Object.getOwnPropertyNames` | власні рядкові, зокрема приховані |
| `Object.getOwnPropertySymbols` | власні символи |
| `Reflect.ownKeys` | усі власні ключі |
| `for...in` | перелічувані, зокрема успадковані |

## Reference type: чому крапка важлива

```js
const obj = { name: "A", hi() { return this?.name; } };
console.log(obj.hi());          // A
console.log((obj.hi)());        // A: parentheses change nothing
console.log((0, obj.hi)());     // undefined: the comma made a plain value
```

`obj.hi` дає не просто функцію, а приховану пару «об'єкт + ім'я». Виклик бере з неї `this`. Будь-яка інша операція (присвоєння, кома, `||`) лишає тільки функцію.

## Рідкісні можливості

- `with` та `arguments.callee` заборонені у строгому режимі.
- `void 0` — короткий запис `undefined`.
- `new.target` у функції показує, чи викликано її з `new`.
- `debugger;` зупиняє виконання, коли відкрито DevTools. Не забудьте прибрати.
