A phone doesn't need a picture 2000 pixels wide. Give the browser a choice.

## srcset and sizes: one picture, several files

```html
<img
  src="tent-800.jpg"
  srcset="tent-400.jpg 400w, tent-800.jpg 800w, tent-1600.jpg 1600w"
  sizes="(min-width: 900px) 50vw, 100vw"
  alt="A green tent" width="800" height="600">
```

- `srcset`: which files there are and how **wide** they are (`400w` = 400 pixels).
- `sizes`: how wide the picture will be **on the screen**. "On a window from 900px it's half the window, otherwise all of it".

The browser multiplies: a phone 400px wide with a sharp screen (2×) needs 800 → it takes `tent-800.jpg`. Without `sizes` it assumes `100vw`.

For icons of a fixed size it's simpler: `srcset="icon.png 1x, icon@2x.png 2x"`.

## picture: different pictures

```html
<picture>
  <source media="(max-width: 600px)" srcset="tent-square.jpg">
  <source type="image/avif" srcset="tent.avif">
  <source type="image/webp" srcset="tent.webp">
  <img src="tent.jpg" alt="A green tent">
</picture>
```

The browser takes the **first suitable** `<source>`. `<img>` is obligatory and stands last: `alt`, the sizes and `loading` are on it.

- `media`: another crop for phones (*art direction*).
- `type`: a new format for those who understand it.

## Formats

| Format | For |
| --- | --- |
| SVG | icons, logos, diagrams: sharp at any size |
| AVIF, WebP | photos: 30–50% smaller than JPEG |
| JPEG | photos, works everywhere |
| PNG | screenshots, transparency |
| GIF | better not: a muted video is ten times smaller |
