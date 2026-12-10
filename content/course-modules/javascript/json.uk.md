JSON — це **текстовий формат**, схожий на JavaScript, але суворіший: лише подвійні лапки, жодних коментарів, кінцевих ком, `undefined`, функцій чи дат.

```js
const user = { name: "Ann", tags: ["a"], born: new Date(0), hi() {}, x: undefined };
console.log(JSON.stringify(user));
// {"name":"Ann","tags":["a"],"born":"1970-01-01T00:00:00.000Z"}
```

## Що stringify робить із незвичними значеннями

| Значення | В об'єкті | У масиві |
| --- | --- | --- |
| `undefined`, функція, символ | зникає | `null` |
| `NaN`, `Infinity` | `null` | `null` |
| `Date` | рядок ISO | рядок ISO |
| `Map`, `Set` | `{}` | `{}` |
| BigInt | TypeError | TypeError |
| Циклічне посилання | TypeError | TypeError |

## Додаткові аргументи

```js
const data = { id: 1, password: "x", nested: { password: "y", ok: true } };
console.log(JSON.stringify(data, (key, value) => (key === "password" ? undefined : value)));
// {"id":1,"nested":{"ok":true}}
console.log(JSON.stringify({ a: 1 }, null, 2)); // indented by two spaces
```

Другий аргумент — **replacer** (функція або список ключів), третій — відступ. Об'єкт із методом `toJSON()` сам вирішує, що записати: саме так `Date` стає рядком.

## Розбір і відновлення

```js
const text = '{"title":"Meetup","date":"2026-05-01T10:00:00.000Z"}';
const event = JSON.parse(text, (key, value) => (key === "date" ? new Date(value) : value));
console.log(event.date.getUTCFullYear()); // 2026
```

## Не довіряйте вхідним даним

`JSON.parse` кидає SyntaxError на хибному тексті, тож загортайте його в `try/catch`. А чинний JSON — ще не чинні **дані**: перевіряйте поля перед використанням, вручну або бібліотекою на зразок Zod.
