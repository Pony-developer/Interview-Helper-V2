The type changes the keyboard on a phone, the check of the value and the look.

| `type` | For | What you get |
| --- | --- | --- |
| `text` | anything; the default | |
| `email` | email | a keyboard with @, a check |
| `tel` | phone | a digital keyboard; **no check** |
| `url` | an address | a keyboard with /, a check |
| `password` | a password | dots |
| `search` | search | a clearing cross |
| `number` | **amounts** | arrows; `min`, `max`, `step` |
| `range` | an approximate number | a slider |
| `date`, `time`, `datetime-local` | date and time | a calendar; the value is `2026-05-12` |
| `month`, `week` | a month, a week | weak support |
| `color` | a color | a palette; the value is `#ff0000` |
| `file` | files | a choice of a file |
| `checkbox`, `radio` | a choice | |
| `hidden` | data for the server | isn't seen |

An unknown type becomes `text`, so nothing ever breaks.

## number isn't for everything made of digits

The arrows and the mouse wheel change the value, and zeros at the beginning vanish. A card number, a postal code, a one-time code, a phone **aren't amounts**: nobody adds one to them. For them:

```html
<input inputmode="numeric" pattern="\d{5}">
```

`inputmode` changes only the keyboard: `numeric`, `decimal`, `tel`, `email`, `url`, `search`, `none`.

## step

`<input type="number">` accepts only whole numbers! For prices, write `step="0.01"`, and `step="any"` for any.

## file

`accept="image/*"` or `accept=".pdf,.docx"` is a filter in the dialog, not protection. `multiple` allows several files, `capture="environment"` opens the phone's camera.

## hidden

An `<input type="hidden">` isn't a secret: anyone can see and change it in DevTools.
