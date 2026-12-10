A `Date` is a single number inside: milliseconds since 1 January 1970 UTC (a **timestamp**). Time zones matter only when you read or print it.

```js
console.log(new Date(0).toISOString());      // 1970-01-01T00:00:00.000Z
const d = new Date(2026, 0, 31);             // 31 January: months start at 0!
console.log(d.getMonth(), d.getDay());       // 0 6  (day of week, Sunday is 0)
console.log(Date.now() > 0);                 // true: the current timestamp
```

## Four traps

1. **Months count from 0**, days of the month from 1.
2. `getDay()` is the day of the *week*; the day of the month is `getDate()`.
3. `new Date("2026-05-01")` is midnight **UTC**, but `new Date("2026-05-01T00:00")` is midnight **local**. In Kyiv they differ by 3 hours in summer.
4. Dates are **mutable**: `setDate` changes the object. Copy first with `new Date(d)`.

## Auto-correction

Out-of-range values roll over, which makes date arithmetic easy:

```js
const due = new Date(2026, 0, 31);
due.setDate(due.getDate() + 1);
console.log(due.getMonth(), due.getDate());      // 1 1: 1 February
console.log(new Date(2026, 2, 0).getDate());     // 28: day 0 of March is the last of February
```

## Difference

```js
const day = 24 * 60 * 60 * 1000;
const from = Date.UTC(2026, 0, 1), to = Date.UTC(2026, 11, 25);
console.log((to - from) / day); // 358
```

Use UTC for counting days: with daylight saving time a local day may have 23 or 25 hours.

## Printing

```js
const when = new Date(Date.UTC(2026, 4, 1, 9, 30));
const fmt = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeZone: "Europe/Kyiv" });
console.log(fmt.format(when)); // 1 травня 2026 р.
```

Rule of thumb: **store and send UTC** (`toISOString()`), convert to local time only when showing it to a person. The new `Temporal` API fixes the flaws of `Date` and is arriving in browsers; until then, libraries such as date-fns or Luxon help.
