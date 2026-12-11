Built-in messages can't be styled, and they vanish. So big projects write their own. The markup must connect the error with the field:

```html
<form novalidate>
  <div role="alert">
    <p>Fix 1 mistake:</p>
    <ul><li><a href="#email">Email: there's no @</a></li></ul>
  </div>

  <label for="email">Email <span>(required)</span></label>
  <input id="email" name="email" type="email" required
         aria-invalid="true" aria-describedby="email-error">
  <p id="email-error">Enter an email like name@example.com</p>
</form>
```

- `aria-invalid="true"`: the field is announced as wrong. When it's fixed, remove it.
- `aria-describedby` reads the error after the name of the field.
- `role="alert"`: the summary is read out as soon as it appears. After sending, move the focus to it or to the first wrong field.
- A red border alone isn't enough: color-blind people won't notice. You need text or an icon.

## A good text of an error

| Bad | Good |
| --- | --- |
| Error | Enter your name |
| Invalid value | The date must be in the future |
| Error 422 | This email is already registered. Log in? |

Say **what's wrong and how to fix it**. Don't blame or joke.

## When to check

After leaving the field or after sending, not on every letter: "o" isn't an email yet, but the person isn't to blame. And don't disable the "Send" button until everything's right: nobody will understand why it's gray.
