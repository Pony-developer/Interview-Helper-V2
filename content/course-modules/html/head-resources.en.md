```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tents — Space Club</title>
  <meta name="description" content="Light tents for two: 12 models from 900 grams.">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/css/style.css">
  <script src="/js/app.js" defer></script>
</head>
```

## Styles

`<link rel="stylesheet" href="…">` connects a CSS file. A void element: no end tag. Several files are applied in order. For a few rules there's `<style>` right in the `head`.

## Scripts

`<script src="…"></script>` **needs** an end tag, even though it's empty.

| | Loading | Runs |
| --- | --- | --- |
| `<script src>` | stops the reading of the page | right away |
| `<script src async>` | in parallel | as soon as it arrives, in any order |
| `<script src defer>` | in parallel | after the whole page is read, in order |

A script with neither word in the `head` blocks the page and can't find the elements below it. `defer` solves both problems, so it's the usual choice. `type="module"` is deferred by itself.

## The icon

`<link rel="icon">` is the picture on the tab. SVG is sharp at any size; for an iPhone's home screen add `<link rel="apple-touch-icon" href="/icon-180.png">`.

## The description

`<meta name="description">` doesn't affect the position in search, but it often becomes the text under the link. One or two sentences, different on every page.

## What doesn't go into head

Nothing visible. The first `<p>` or `<div>` in the `head` makes the browser close it and open the `body`.
