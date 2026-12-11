**Design tokens** are named decisions: colors, spacing, radii. A good system has two levels:

```css
:root {
  --green-600: #15803d;
  --gray-50: #f9fafb;
  --gray-900: #111827;

  --color-bg: var(--gray-50);
  --color-text: var(--gray-900);
  --color-primary: var(--green-600);
}
```

The first level is a palette ("what we have"), the second is a purpose ("what it's for"). Components use only the **second**. Then a dark theme just redefines purposes:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: var(--gray-900);
    --color-text: var(--gray-50);
  }
}
```

## With a switch button

Add an attribute to `html`, and let JavaScript change it:

```css
:root { color-scheme: light dark; }
[data-theme="light"] { color-scheme: light; }
[data-theme="dark"] { color-scheme: dark; }

body {
  background: light-dark(#f9fafb, #111827);
  color: light-dark(#111827, #f9fafb);
}
```

`color-scheme` tells the browser which themes the page supports. It then repaints scrollbars, form fields and the default background by itself. `light-dark()` picks one of two colors by the current scheme.

## Tips for a dark theme

- Not pure black: `#111` is easier on the eyes. Not pure white text.
- Shadows can't be seen on dark; show height with a **lighter** background.
- Lower the saturation of bright colors.
- Check the contrast again.
- Set the theme before the page is drawn (a small script in `<head>`), or there'll be a white flash.
