**Деструктуризація** розпаковує об'єкт чи масив у змінні одним рядком.

```js
const user = { name: "Ann", role: "admin", address: { city: "Lviv" } };
const { name, role: position, age = 18, address: { city } } = user;
console.log(name, position, age, city); // Ann admin 18 Lviv
```

- `role: position` перейменовує;
- `age = 18` задає значення за замовчуванням (лише для `undefined`);
- `address: { city }` спускається на рівень нижче. Якщо `address` немає, буде помилка, тож за потреби додайте `= {}`.

## Масиви

```js
const [first, , third = "none", ...rest] = ["a", "b", undefined, "d", "e"];
console.log(first, third, rest); // a none [ 'd', 'e' ]
const [year, month] = "2026-05-01".split("-");
console.log(year, month);        // 2026 05
```

Працює з усім, що можна перебрати, зокрема з рядками, `Map` і `Set`.

## Rest: усе інше

```js
const { password, ...safe } = { id: 1, login: "ann", password: "secret" };
console.log(safe); // { id: 1, login: 'ann' }
```

Це найпростіший спосіб скопіювати об'єкт без одного поля.

## У параметрах

```js
function connect({ host = "localhost", port = 5432 } = {}) {
  return `${host}:${port}`;
}
console.log(connect({ port: 3000 })); // localhost:3000
console.log(connect());               // localhost:5432
```

## Spread

Ті самі три крапки з іншого боку `=` **розгортають** значення.

```js
const defaults = { theme: "light", lang: "en" };
const settings = { ...defaults, lang: "uk" }; // later keys win
console.log(settings); // { theme: 'light', lang: 'uk' }
const isAdmin = false;
console.log({ id: 1, ...(isAdmin && { secret: 1 }) }); // { id: 1 }
```

Як їх розрізнити: там, де значення **приймають** (параметр, ліва частина), крапки збирають, і це *rest*. Там, де значення **віддають** (виклик, літерал), вони розгортають, і це *spread*.
