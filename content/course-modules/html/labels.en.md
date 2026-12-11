Every field must have a name that everyone sees. There are two ways to give it:

```html
<!-- 1. for + id -->
<label for="email">Email</label>
<input id="email" name="email" type="email">

<!-- 2. The field inside the label -->
<label>
  Email
  <input name="email" type="email">
</label>
```

What it gives:

- a click on the text puts the cursor in the field: especially useful for tiny checkboxes;
- a screen reader says what to type;
- voice control understands "click Email".

`for` refers to `id`, not to `name`. One field may have several labels, but a label always has one field.

## A placeholder isn't a label

`placeholder="Email"` disappears after the first letter, it's pale, and not everyone can read it. It's only for an **example**: `placeholder="name@example.com"`.

## When there's no room for a label

A search field next to a magnifying glass? Use `aria-label="Search"`. It can be heard but not seen, so a visible label is better.

## A hint

```html
<label for="pass">Password</label>
<input id="pass" type="password" aria-describedby="pass-hint">
<p id="pass-hint">At least 8 characters.</p>
```

`aria-describedby` adds the hint after the name: "Password, edit, at least 8 characters".

## A group

Several radios or checkboxes answering one question are wrapped in `<fieldset>` with a `<legend>`: otherwise it's not clear what "Yes" and "No" are about.
