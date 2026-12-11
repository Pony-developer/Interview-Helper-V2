CSS is forgiving: it never stops with an error. If the browser doesn't understand something, it **silently skips** it and goes on. That's convenient for users and confusing for beginners.

## What gets skipped

```css
p {
  colr: red;
  color: 12px;
  font-size: 18px;
}
```

There is no `colr` property, and `12px` isn't a color, so both lines are dropped. `font-size` still works. A missing semicolon is worse, because it breaks **two** lines:

```css
p {
  color: red
  font-size: 18px;
}
```

The browser reads the value as `red font-size: 18px` and drops it all. A missing `}` can swallow the rest of the file.

A selector the browser can't read kills the whole rule, even if it's one of several in a list: `h1, p:::x { color: red }` colors nothing.

## Comments

```css
/* The only kind of comment. It can take several lines. */
```

`//` is not a comment in CSS: the browser will try to read it as part of the next rule.

## DevTools: your best friend

Right-click an element and choose **Inspect** (or press F12).

- **Styles** shows every rule that matches the element. Crossed-out lines lost to another rule; a warning triangle marks a typo.
- Click any value to change it live. Arrow keys nudge numbers.
- **Computed** shows the final value of each property.
- The box diagram shows the element's size, padding and margin.

When "CSS doesn't work", check three things in order: is the file loaded, does the rule show up in Styles, is the line crossed out?
