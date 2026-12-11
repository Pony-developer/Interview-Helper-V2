In frameworks you write "almost HTML", and the browser still gets ordinary HTML. Knowing the differences saves hours.

| HTML | React (JSX) | Angular | Razor (.NET) |
| --- | --- | --- | --- |
| `class="a"` | `className="a"` | `class="a"`, `[class.on]="x"` | `class="a"` |
| `for="id"` | `htmlFor="id"` | `for="id"` | `asp-for="Name"` |
| `onclick="f()"` | `onClick={f}` | `(click)="f()"` | `onclick` or a form |
| `value="5"` | `value={count}` | `[value]="count"` | `value="@count"` |
| `<br>` | `<br />` is obligatory | `<br>` | `<br>` |
| `style="color: red"` | `style={{ color: "red" }}` | `[style.color]="c"` | `style="color: @c"` |
| a comment | `{/* … */}` | `<!-- -->` | `@* … *@` |
| a condition | `{ok && <p>…</p>}` | `@if (ok) {…}` | `@if (ok) {…}` |
| a list | `{list.map(x => <li key={x.id}>…)}` | `@for (x of list; track x.id) {…}` | `@foreach (var x in list) {…}` |

## All of them escape

`{name}`, `{{ name }}` and `@name` put out text safely. Raw HTML is a special, dangerous word: `dangerouslySetInnerHTML`, `[innerHTML]` (Angular cleans it), `@Html.Raw`.

## Typical mistakes

- A wrapper for the sake of a wrapper: use `<>…</>` in React, `<ng-container>` in Angular.
- `<div onClick>` instead of `<button>`.
- A list without `<ul>`, a form without `<form>` (Enter doesn't work!).
- An `id` written by hand in a component that appears on the page twice: take `useId()`.
- Invalid nesting (`<p><div>`): a hydration error.
- `tabIndex`, `aria-label`: in JSX, ARIA attributes keep their dashes.

A framework doesn't replace knowing HTML: bad markup stays bad in any of them.
