In the first exercises you wrote fragments. A complete page has a skeleton:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Space Club</title>
  </head>
  <body>
    <h1>Welcome!</h1>
  </body>
</html>
```

| Line | What it's for |
| --- | --- |
| `<!DOCTYPE html>` | Turns on the standards mode. Without it browsers imitate the mistakes of the 1990s (*quirks mode*), and sizes go wrong. |
| `<html lang="en">` | The root. `lang` is the language of the text: pronunciation, translation, hyphens. |
| `<head>` | Information **about** the page. It isn't shown. |
| `<meta charset="utf-8">` | The encoding. It must be within the first 1024 bytes, so it goes first. |
| `<meta name="viewport" …>` | Without it a phone draws a page 980px wide and shrinks it. |
| `<title>` | The name of the tab, the bookmark and the search result. |
| `<body>` | Everything the visitor sees. |

## Details people ask about at interviews

- `<!DOCTYPE html>` isn't a tag and has no version: HTML is now a *living standard* that's updated continuously.
- If you forget `<head>` or `<body>`, the browser will add them itself. Write them anyway: other people read the code.
- `user-scalable=no` in viewport forbids zooming. Don't: it takes the page away from those who see poorly.
- `title` should begin with what is unique: `Tents — Space Club`, not `Space Club — Tents`.
