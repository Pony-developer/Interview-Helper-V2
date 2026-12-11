## A template of a field

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" required
       autocomplete="email" aria-describedby="email-hint">
<p id="email-hint">We'll send the receipt here</p>
```

## Which field to choose

| Data | Markup |
| --- | --- |
| name | `type="text" autocomplete="name"` |
| email | `type="email" autocomplete="email"` |
| phone | `type="tel" autocomplete="tel"` |
| a new password | `type="password" autocomplete="new-password" minlength="8"` |
| a code from an SMS | `inputmode="numeric" autocomplete="one-time-code"` |
| a price | `type="number" min="0" step="0.01"` |
| a quantity | `type="number" min="1"` |
| a card, a postal code | `inputmode="numeric" pattern="…"` |
| a date | `type="date" min="…"` |
| a long text | `<textarea maxlength="…">` |
| one of 2–5 | radios in a `fieldset` |
| one of many | `<select>` |
| several | checkboxes in a `fieldset` |
| yes or no | one checkbox |
| a file | `type="file" accept="…"` + `enctype="multipart/form-data"` |

## Patterns

| What | `pattern` |
| --- | --- |
| 5 digits | `\d{5}` |
| a Ukrainian phone | `\+380\d{9}` |
| month/year | `(0[1-9]\|1[0-2])/\d{2}` |
| Latin letters and digits | `[A-Za-z0-9]+` |
| at least one digit | `.*\d.*` |

## A check list before release

- [ ] every field has `name` and a label;
- [ ] GET for reading, POST for changes;
- [ ] groups in `fieldset` + `legend`;
- [ ] buttons that don't send have `type="button"`;
- [ ] errors are text, connected with the fields;
- [ ] it works from the keyboard and on a phone;
- [ ] the server checks everything again.
