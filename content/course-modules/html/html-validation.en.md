The browser checks the fields before sending and shows a message in the person's language. You only write attributes:

| Attribute | Checks |
| --- | --- |
| `required` | not empty; for a checkbox, checked |
| `type="email"`, `type="url"` | the format |
| `min`, `max`, `step` | numbers and dates |
| `minlength`, `maxlength` | the length of a text |
| `pattern` | a regular expression |

```html
<input name="zip" required pattern="\d{5}" title="Five digits">
```

## pattern

- The **whole** value must match, so `^` and `$` aren't needed.
- An **empty** value always passes: add `required`.
- Explain the format in a visible text; browsers also add `title` to the message.

| Pattern | What it is |
| --- | --- |
| `\d{5}` | five digits |
| `[A-Za-z]{2,}` | two or more Latin letters |
| `\+380\d{9}` | a Ukrainian phone |
| `[^@]+@company\.com` | an email of one company |

## Switching off

`<form novalidate>` switches the checks off for all the form: when JavaScript does them. `<button formnovalidate>` switches them off for one button: "Save a draft". The same way `formaction` and `formmethod` change the address and the method for one button.

## For CSS

`:valid`, `:invalid`, `:required`, `:user-invalid` (only after the person has touched the field).

## Never trust it

Built-in checks are for **convenience**, not protection: anyone can remove `required` in DevTools or send a request without the form. The server always checks everything again.
