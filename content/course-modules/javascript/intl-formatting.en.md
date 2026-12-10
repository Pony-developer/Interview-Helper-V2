The same number is written `1,234.5` in New York, `1 234,5` in Kyiv and `1.234,5` in Berlin. Don't glue such strings by hand: the built-in `Intl` object knows the rules of hundreds of languages.

## Numbers and money

```js
const uah = new Intl.NumberFormat("uk-UA", { style: "currency", currency: "UAH" });
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
const short = new Intl.NumberFormat("en", { notation: "compact" });
console.log(uah.format(1234.5));      // 1 234,50 ₴
console.log(percent.format(0.1234));  // 12.3%
console.log(short.format(1250000));   // 1.3M
```

Two details that surprise people:

- the space in `1 234` is **non-breaking** (code 160), so `text.split(" ")` won't find it;
- the result is for reading only. Never parse it back; keep the original number.

## Dates

```js
const date = new Date(Date.UTC(2026, 4, 1, 9, 30));
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/Kyiv" });
const time = new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: "Europe/Kyiv" });
console.log(day.format(date));   // 1 May 2026
console.log(time.format(date));  // 12:30
```

Always name the `timeZone` when the moment matters: without it the result depends on the computer's settings, and a test that passes at your desk fails on a server.

## Lists, names and "3 days ago"

```js
console.log(new Intl.ListFormat("en").format(["tea", "coffee", "cocoa"])); // tea, coffee, and cocoa
console.log(new Intl.DisplayNames("en", { type: "region" }).of("UA"));      // Ukraine
const ago = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
console.log(ago.format(-1, "day"), "|", ago.format(2, "week"));             // yesterday | in 2 weeks
```

## Speed

Creating a formatter is expensive, formatting is cheap. In a table of a thousand rows create it **once** outside the loop. `number.toLocaleString(...)` is handy for a single value, but it may build a new formatter every time.
