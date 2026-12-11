## lang

```html
<html lang="uk">
  …
  <p>Він сказав: <q lang="en">Good morning</q>.</p>
```

The code is by the BCP 47 standard: `uk`, `en`, `en-GB`, `pt-BR`, `zh-Hant`. Ukrainian is `uk`, not `ua` (that's the country).

What it changes: the voice of a screen reader, the offer to translate, hyphens (`hyphens: auto`), quotation marks of `<q>`, sorting and spell check.

## dir

Arabic and Hebrew are written from right to left:

```html
<html lang="ar" dir="rtl">
```

The whole page is mirrored: text, tables, lists. In CSS, instead of `left`/`right` use `start`/`end`. For one field with unknown text: `dir="auto"`, the direction by the first letter.

`<bdi>` isolates a name in an unknown language, so that it doesn't shuffle what's nearby:

```html
<li><bdi>إيان</bdi>: 3 posts</li>
```

## translate

`translate="no"` forbids the translator to touch brands, code and names: `<code translate="no">`.

## A switch of languages

```html
<nav aria-label="Language">
  <a href="/uk/" lang="uk" hreflang="uk">Українська</a>
  <a href="/en/" lang="en" hreflang="en" aria-current="page">English</a>
</nav>
```

- The names are in **their own** languages: a person who doesn't know English won't find "Ukrainian".
- `lang` is the language of the link's text, `hreflang` the language of the page behind it.
- A flag isn't a language: which one is for Spanish?

## Numbers and dates

`<time datetime="2026-05-12">` is the same for everyone, and the text is local: `12 травня 2026`, `May 12, 2026`. JavaScript's `Intl` helps.
