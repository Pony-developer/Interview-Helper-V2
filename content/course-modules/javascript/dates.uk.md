Усередині `Date` лежить одне число: мілісекунди від 1 січня 1970 року за UTC (**часова мітка**). Часовий пояс важливий лише тоді, коли ви її читаєте чи друкуєте.

```js
console.log(new Date(0).toISOString());      // 1970-01-01T00:00:00.000Z
const d = new Date(2026, 0, 31);             // 31 January: months start at 0!
console.log(d.getMonth(), d.getDay());       // 0 6  (day of week, Sunday is 0)
console.log(Date.now() > 0);                 // true: the current timestamp
```

## Чотири пастки

1. **Місяці рахуються від 0**, а дні місяця — від 1.
2. `getDay()` — це день *тижня*; день місяця дає `getDate()`.
3. `new Date("2026-05-01")` — північ за **UTC**, а `new Date("2026-05-01T00:00")` — північ за **місцевим** часом. Улітку в Києві різниця 3 години.
4. Дати **змінювані**: `setDate` змінює сам об'єкт. Спершу скопіюйте: `new Date(d)`.

## Автовиправлення

Значення поза межами переносяться далі, і це спрощує арифметику дат:

```js
const due = new Date(2026, 0, 31);
due.setDate(due.getDate() + 1);
console.log(due.getMonth(), due.getDate());      // 1 1: 1 February
console.log(new Date(2026, 2, 0).getDate());     // 28: day 0 of March is the last of February
```

## Різниця

```js
const day = 24 * 60 * 60 * 1000;
const from = Date.UTC(2026, 0, 1), to = Date.UTC(2026, 11, 25);
console.log((to - from) / day); // 358
```

Дні рахуйте в UTC: через переведення годинників місцева доба може мати 23 або 25 годин.

## Друк

```js
const when = new Date(Date.UTC(2026, 4, 1, 9, 30));
const fmt = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeZone: "Europe/Kyiv" });
console.log(fmt.format(when)); // 1 травня 2026 р.
```

Правило: **зберігайте й передавайте UTC** (`toISOString()`), а на місцевий час переводьте лише для показу людині. Новий API `Temporal` виправляє вади `Date` і вже з'являється в браузерах; до того допоможуть бібліотеки date-fns або Luxon.
