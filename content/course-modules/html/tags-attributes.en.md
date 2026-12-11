```html
<a href="/about" title="Our story">About us</a>
```

- `<a …>` is the **start tag**, `</a>` is the **end tag**.
- `About us` is the **content**.
- All of it together is an **element**.
- `href="/about"` is an **attribute**: a name and a value with extra information. Attributes live only in the start tag and are separated by spaces.

## Void elements

Some elements have no content, so they have no end tag: `<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`. You may meet `<br />` with a slash; it means the same.

All other elements need an end tag. `<div />` **doesn't close** the `div`: the browser ignores the slash.

## Boolean attributes

Some attributes are like a switch: if it's there, it's on.

```html
<input disabled>
<input disabled="false">  <!-- also disabled! -->
```

To switch it off, remove the attribute.

## Nesting

Elements go inside one another like boxes. A box that is opened last is closed first:

```html
<p>It's <strong>very <em>important</em></strong>.</p>   <!-- right -->
<p>It's <strong>very <em>important</strong></em>.</p>   <!-- wrong -->
```

The element outside is the **parent**, the one inside is its **child**. Two children of one parent are **siblings**.

## Spaces and comments

Any number of spaces and line breaks in a row is **one space** on the page. So indent the code as you like: two spaces per level is the common style.

```html
<!-- A comment: the browser doesn't show it, but anyone can read it in the source -->
```

Tag and attribute names don't depend on case, but everyone writes them in lowercase.
