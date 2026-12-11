## Filters

```css
.photo { filter: grayscale(1) contrast(1.2); }
.photo:hover { filter: none; }
.glass {
  background: rgb(255 255 255 / 20%);
  backdrop-filter: blur(12px);
}
```

`filter` changes the element itself: `blur`, `brightness`, `contrast`, `grayscale`, `saturate`, `hue-rotate`, `drop-shadow`. `backdrop-filter` changes what's **behind** it: that's frosted glass. The background must be half-transparent, otherwise there's nothing to see through.

`mix-blend-mode: multiply` mixes an element with what's under it, as in Photoshop.

## clip-path: cut a shape

```css
.hex { clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
.circle { clip-path: circle(40%); }
.slant { clip-path: polygon(0 0, 100% 0, 100% 85%, 0 100%); }
```

Points go around the shape: x from the left, y from the top. What's cut off can't be seen or clicked. Two polygons with the same number of points change smoothly into one another.

## mask: transparency from a picture

```css
.fade { mask-image: linear-gradient(black 70%, transparent); }
```

Where the mask is transparent, the element is invisible. That's how text "melts" at the bottom. A mask has soft edges; `clip-path` has sharp ones.

## A triangle of borders

A classic interview question. Borders meet at an angle, so with zero size each one is a triangle. Keep one:

```css
.arrow {
  width: 0;
  height: 0;
  border: 10px solid transparent;
  border-bottom-color: black;
}
```

Today `clip-path: polygon(50% 0, 100% 100%, 0 100%)` is simpler.
