У фреймворках пишуть «майже HTML», а браузер однаково дістає звичайний. Знання відмінностей береже години.

| HTML | React (JSX) | Angular | Razor (.NET) |
| --- | --- | --- | --- |
| `class="a"` | `className="a"` | `class="a"`, `[class.on]="x"` | `class="a"` |
| `for="id"` | `htmlFor="id"` | `for="id"` | `asp-for="Name"` |
| `onclick="f()"` | `onClick={f}` | `(click)="f()"` | `onclick` або форма |
| `value="5"` | `value={count}` | `[value]="count"` | `value="@count"` |
| `<br>` | `<br />` обов'язково | `<br>` | `<br>` |
| `style="color: red"` | `style={{ color: "red" }}` | `[style.color]="c"` | `style="color: @c"` |
| коментар | `{/* … */}` | `<!-- -->` | `@* … *@` |
| умова | `{ok && <p>…</p>}` | `@if (ok) {…}` | `@if (ok) {…}` |
| список | `{list.map(x => <li key={x.id}>…)}` | `@for (x of list; track x.id) {…}` | `@foreach (var x in list) {…}` |

## Усі вони екранують

`{name}`, `{{ name }}` та `@name` виводять текст безпечно. Сирий HTML — особливе, небезпечне слово: `dangerouslySetInnerHTML`, `[innerHTML]` (Angular його чистить), `@Html.Raw`.

## Типові помилки

- Обгортка заради обгортки: у React беріть `<>…</>`, в Angular — `<ng-container>`.
- `<div onClick>` замість `<button>`.
- Список без `<ul>`, форма без `<form>` (Enter не працює!).
- `id`, записаний вручну в компоненті, що є на сторінці двічі: беріть `useId()`.
- Неправильна вкладеність (`<p><div>`): помилка гідратації.
- `tabIndex`, `aria-label`: у JSX атрибути ARIA зберігають дефіси.

Фреймворк не замінює знання HTML: погана розмітка лишається поганою в кожному.
