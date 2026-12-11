## What happens to CSS before it reaches the browser

1. **Sass or PostCSS** turn your code into plain CSS.
2. **Autoprefixer** adds `-webkit-` where it's needed.
3. **The bundler** (Vite, webpack, Next.js) joins files and makes class names unique (CSS Modules).
4. **The minifier** (Lightning CSS, cssnano) removes spaces and comments.
5. **A hash in the name**, `style.8f3a1.css`, lets the file be cached forever: a new version has a new name.
6. **Source maps** show the original file in DevTools.

## Stylelint: a spell checker for CSS

```json
{
  "extends": "stylelint-config-standard",
  "rules": {
    "declaration-no-important": true,
    "selector-max-id": 0,
    "max-nesting-depth": 3
  }
}
```

It catches typos, unknown properties, duplicates, and forbids what the team agreed not to do. It runs in the editor and in CI.

## Can I use this property?

- **Baseline** on MDN: *Widely available* means it's worked in all browsers for at least 30 months.
- **caniuse.com** shows versions and percentages.
- **browserslist** in `package.json` tells the tools which browsers you support:

```json
{ "browserslist": ["defaults and fully supports es6-module"] }
```

## Tests for looks

Ordinary tests don't see that a button has become invisible. **Visual tests** take screenshots and compare them with the previous ones:

```js
await expect(page).toHaveScreenshot("home.png");
```

Playwright does it by itself; Chromatic and Percy are services. Turn off animations and use the same system and fonts, or the tests will fail for no reason.

## What else to check by hand

Zoom to 200%, the Tab key, the dark theme, a 320px window, very long text, a real phone.
