Ukrainian text is about 20–30% longer than English; German is longer still. A button labelled "Save" may become "Зберегти" or "Speichern". So the first rule of international CSS: **never set a fixed width for text**. Use `min-width`, `padding`, `fit-content`.

## Direction

```html
<html lang="ar" dir="rtl">
```

With `dir="rtl"`, flex rows and grid columns go from right to left by themselves, and so do logical properties (`margin-inline-start`). Physical ones (`margin-left`) don't. Icons with a direction, such as arrows, must be mirrored:

```css
:dir(rtl) .arrow { scale: -1 1; }
```

## Language

```css
q:lang(uk) { quotes: "«" "»" "„" "“"; }
q:lang(de) { quotes: "„" "“"; }
:lang(uk) { hyphens: auto; }
```

`:lang()` follows the `lang` attribute, including inherited. Put it on the element itself, `q:lang(uk)`: `:lang(uk) q` would mean "a quote anywhere inside Ukrainian text", and on an English page `:lang(en) q` matches every quote. Hyphenation needs `lang` too: the browser hyphenates by the rules of that language.

## Vertical writing

```css
.vertical { writing-mode: vertical-rl; }
.sideways { writing-mode: vertical-rl; text-orientation: mixed; }
.upright { text-combine-upright: all; }
```

Used for Japanese and Chinese, and for narrow side captions such as table headers. With `writing-mode`, the **inline** axis turns vertical: `inline-size` is now the height. That's exactly why logical properties exist.

## Fonts and numbers

Make sure the font has all the letters: a missing letter is taken from another font and looks wrong. Format dates and numbers with `Intl` in JavaScript, not in CSS.
