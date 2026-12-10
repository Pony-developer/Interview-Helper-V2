Поставте перед шаблонним рядком ім'я функції, і JavaScript викличе її зі шматками шаблону замість того, щоб зібрати рядок.

```js
function show(strings, ...values) {
  console.log(strings); // [ 'Hi ', ', you have ', ' messages' ]
  console.log(values);  // [ 'Ann', 5 ]
}
const name = "Ann";
show`Hi ${name}, you have ${5} messages`;
```

Перший аргумент — масив сталих частин тексту, решта — значення. Частин тексту завжди на одну більше, ніж значень.

## Навіщо це: безпечний HTML

Тег може по-різному обробляти сталий текст (його писали ви) і значення (їх міг написати користувач):

```js
const escape = (s) => String(s)
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

function html(strings, ...values) {
  return strings.reduce((out, part, i) =>
    out + part + (i < values.length ? escape(values[i]) : ""), "");
}
const comment = '<img src=x onerror="steal()">';
console.log(html`<p>${comment}</p>`);
// <p>&lt;img src=x onerror=&quot;steal()&quot;></p>
```

Та сама ідея захищає SQL-запити в бібліотеках (значення стають параметрами запиту) і лежить в основі CSS-in-JS та GraphQL-тегів.

## Сирі рядки

`String.raw` — вбудований тег, який не чіпає зворотних скісних рисок. Це зручно для шляхів Windows і регулярних виразів:

```js
console.log(String.raw`C:\new\table`); // C:\new\table
console.log(`C:\new`.length);          // 5: \n became a line break
```
