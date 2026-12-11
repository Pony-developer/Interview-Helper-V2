```html
<img src="tent.jpg" alt="A green tent by the lake" width="800" height="600" loading="lazy">
```

| Attribute | Why |
| --- | --- |
| `src` | the file |
| `alt` | the text **instead** of the picture |
| `width`, `height` | real size in pixels, no units: the browser reserves a place, and the text doesn't jump |
| `loading="lazy"` | loads only when the visitor scrolls near |
| `fetchpriority="high"` | loads first: for the main picture |
| `decoding="async"` | doesn't hold up the text |

The size on the screen is set in CSS (`max-width: 100%; height: auto`). `width` and `height` only tell the **proportion**.

## How to write alt

Imagine reading the page to a friend over the phone. What would you say about this picture?

| The picture | alt |
| --- | --- |
| carries information | what matters in it: `Sales grew from 20 to 35 million` |
| is inside a link | where the link leads: `Space Club, home page` |
| contains text | the same text |
| only decorates | empty: `alt=""` |
| the same thing is written next to it | empty: `alt=""` |

`alt=""` means "skip it". **No alt at all** is a mistake: the reader will read out the file name, "IMG underscore 2847 dot jpeg".

Don't start with "Image of…": the reader says "image" by itself.

## A caption

```html
<figure>
  <img src="mars.jpg" alt="Red dunes under a pink sky">
  <figcaption>Photo by the Curiosity rover, 2015</figcaption>
</figure>
```

`<figure>` is something you could move to the end of the article: a photo, a chart, a piece of code. The caption is seen by everyone, so it doesn't replace `alt`.

A background picture in CSS has no `alt`, so it's for decoration only.
