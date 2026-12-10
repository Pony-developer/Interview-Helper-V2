Те саме число в Нью-Йорку пишуть `1,234.5`, у Києві — `1 234,5`, а в Берліні — `1.234,5`. Не склеюйте такі рядки вручну: вбудований об'єкт `Intl` знає правила сотень мов.

## Числа та гроші

```js
const uah = new Intl.NumberFormat("uk-UA", { style: "currency", currency: "UAH" });
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
const short = new Intl.NumberFormat("en", { notation: "compact" });
console.log(uah.format(1234.5));      // 1 234,50 ₴
console.log(percent.format(0.1234));  // 12.3%
console.log(short.format(1250000));   // 1.3M
```

Дві подробиці, які дивують:

- пробіл у `1 234` **нерозривний** (код 160), тож `text.split(" ")` його не знайде;
- результат — лише для читання. Не розбирайте його назад, зберігайте вихідне число.

## Дати

```js
const date = new Date(Date.UTC(2026, 4, 1, 9, 30));
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/Kyiv" });
const time = new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: "Europe/Kyiv" });
console.log(day.format(date));   // 1 May 2026
console.log(time.format(date));  // 12:30
```

Завжди вказуйте `timeZone`, якщо мить важлива: без нього результат залежить від налаштувань комп'ютера, і тест, що проходить у вас, падає на сервері.

## Списки, назви та «3 дні тому»

```js
console.log(new Intl.ListFormat("en").format(["tea", "coffee", "cocoa"])); // tea, coffee, and cocoa
console.log(new Intl.DisplayNames("en", { type: "region" }).of("UA"));      // Ukraine
const ago = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
console.log(ago.format(-1, "day"), "|", ago.format(2, "week"));             // yesterday | in 2 weeks
```

## Швидкість

Створити форматер дорого, а форматувати дешево. У таблиці на тисячу рядків створіть його **один раз** поза циклом. `number.toLocaleString(...)` зручний для одного значення, але може щоразу будувати новий форматер.
