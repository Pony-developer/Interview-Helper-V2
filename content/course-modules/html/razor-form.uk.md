Форма Razor із tag helpers:

```html
<form asp-controller="Account" asp-action="Login" method="post">
  <label asp-for="Email"></label>
  <input asp-for="Email" />
  <span asp-validation-for="Email"></span>
  <button type="submit">Log in</button>
</form>
```

Модель: `Email` — пошта, обов'язкова, показується як `Your email`. Напишіть HTML, що вийде, за такими правилами:

- адреса — `/Account/Login`;
- `asp-for` дає `id` і `name` = `Email`, тип — за атрибутом моделі, і `for` у підписі;
- сервер додає приховане поле `__RequestVerificationToken` із токеном (нехай `abc`);
- помилка — `span` з id `Email-error`, пов'язаний із полем. `required` додайте самі.
