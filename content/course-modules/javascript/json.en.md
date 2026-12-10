JSON is a **text format** that looks like JavaScript but is stricter: double quotes only, no comments, no trailing commas, no `undefined`, functions or dates.

```js
const user = { name: "Ann", tags: ["a"], born: new Date(0), hi() {}, x: undefined };
console.log(JSON.stringify(user));
// {"name":"Ann","tags":["a"],"born":"1970-01-01T00:00:00.000Z"}
```

## What stringify does with odd values

| Value | In an object | In an array |
| --- | --- | --- |
| `undefined`, function, symbol | dropped | `null` |
| `NaN`, `Infinity` | `null` | `null` |
| `Date` | ISO string | ISO string |
| `Map`, `Set` | `{}` | `{}` |
| BigInt | TypeError | TypeError |
| Circular reference | TypeError | TypeError |

## The extra arguments

```js
const data = { id: 1, password: "x", nested: { password: "y", ok: true } };
console.log(JSON.stringify(data, (key, value) => (key === "password" ? undefined : value)));
// {"id":1,"nested":{"ok":true}}
console.log(JSON.stringify({ a: 1 }, null, 2)); // indented by two spaces
```

The second argument is a **replacer** (a function or a list of keys), the third is the indentation. An object with a `toJSON()` method decides for itself what to write: this is how `Date` becomes a string.

## Parsing and reviving

```js
const text = '{"title":"Meetup","date":"2026-05-01T10:00:00.000Z"}';
const event = JSON.parse(text, (key, value) => (key === "date" ? new Date(value) : value));
console.log(event.date.getUTCFullYear()); // 2026
```

## Never trust the input

`JSON.parse` throws a SyntaxError on bad text, so wrap it in `try/catch`. And valid JSON isn't valid **data**: check the fields before you use them, by hand or with a library such as Zod.
