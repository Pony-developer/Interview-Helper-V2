A Razor form with tag helpers:

```html
<form asp-controller="Account" asp-action="Login" method="post">
  <label asp-for="Email"></label>
  <input asp-for="Email" />
  <span asp-validation-for="Email"></span>
  <button type="submit">Log in</button>
</form>
```

The model: `Email` is an email, required, shown as `Your email`. Write the resulting HTML by these rules:

- the address is `/Account/Login`;
- `asp-for` gives `id` and `name` = `Email`, the type by the attribute of the model, and `for` on the label;
- the server adds a hidden field `__RequestVerificationToken` with a token (let it be `abc`);
- the error is a `span` with the id `Email-error`, connected to the field. Add `required` yourself.
