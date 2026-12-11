People hate filling in forms. The browser already knows their name, address and card: tell it what's where.

```html
<input name="email" type="email" autocomplete="email">
<input name="tel" type="tel" autocomplete="tel">
<input name="pass" type="password" autocomplete="new-password">
```

| `autocomplete` | What it is |
| --- | --- |
| `name`, `given-name`, `family-name` | full name, first name, last name |
| `email`, `tel`, `username` | |
| `current-password` | the password at login |
| `new-password` | a new one: the browser will offer a strong password |
| `one-time-code` | a code from an SMS: the phone will suggest it |
| `street-address`, `address-level2` (city), `postal-code`, `country` | the address |
| `cc-number`, `cc-exp`, `cc-csc`, `cc-name` | the card |
| `bday` | date of birth |
| `off` | don't suggest (browsers ignore it for passwords) |

You can also say whose: `autocomplete="shipping street-address"` or `billing postal-code`.

It's not only comfort: for personal data, accessibility standard WCAG 1.3.5 requires these values.

## The keyboard

| Attribute | What it does |
| --- | --- |
| `inputmode="numeric"` | digits |
| `enterkeyhint="search"` | the word on the Enter key: `go`, `done`, `next`, `send` |
| `autocapitalize="none"` | no capital letter: for logins |
| `spellcheck="false"` | no red underline: for codes and names |

## autofocus

One field on a page may have `autofocus`. It's good on a page of search or login and bad everywhere else: the page scrolls by itself, and a screen reader misses everything above.

## Don't forbid pasting

`onpaste="return false"` in a password field kills password managers, and people choose `123456`.
