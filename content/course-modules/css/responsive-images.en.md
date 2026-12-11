The base rule of every site:

```css
img, video {
  display: block;
  max-width: 100%;
  height: auto;
}
```

The image shrinks with its block but never gets larger than its real size.

## object-fit: crop without distortion

If you set both width and height, the image stretches. `object-fit` decides how it fills the frame:

```css
.avatar {
  width: 80px;
  height: 80px;
  object-fit: cover;
  object-position: top;
}
```

| Value | Result |
| --- | --- |
| `fill` | stretches (the default) |
| `cover` | fills the frame, the extra is cut off |
| `contain` | fits whole, with empty stripes |

It's like `background-size`, but for `<img>`. `object-position` says which part to keep.

## Don't let the page jump

While the image loads, its height is unknown, and then the text jumps. Write the real size in the HTML: `<img width="1200" height="800">`. With `height: auto` the browser reserves the place in the right proportion. Or set `aspect-ratio` in CSS.

## Don't send a phone a 4K photo

That's the job of HTML. The browser picks the file itself:

```html
<img src="cat-800.jpg"
     srcset="cat-400.jpg 400w, cat-800.jpg 800w, cat-1600.jpg 1600w"
     sizes="(width >= 900px) 33vw, 100vw"
     loading="lazy" alt="A cat on a window sill">
```

`sizes` tells how much room the image takes in the layout. `loading="lazy"` delays images below the first screen; don't put it on the main one. For **different pictures** on different screens there's `<picture>` with `<source media="...">`.
