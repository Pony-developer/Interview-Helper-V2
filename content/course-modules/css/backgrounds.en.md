```css
.hero {
  background-color: navy;
  background-image: url("city.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

| `background-size` | Result |
| --- | --- |
| `cover` | fills the whole box, the extra is cut off |
| `contain` | the whole picture is visible, there may be empty space |
| `200px auto` | exact size |

The shorthand puts the size after a slash: `background: url(city.jpg) center / cover no-repeat navy`. It **resets** everything you leave out, so put `background-size` after it, not before.

Use a background for decoration. If the picture carries meaning, use `<img>` with an `alt`.

## Gradients

A gradient is an image the browser draws:

```css
.a { background: linear-gradient(90deg, tomato, gold); }
.b { background: radial-gradient(circle at top, white, skyblue); }
.c { background: conic-gradient(tomato 0 25%, gold 0 60%, teal 0); }
```

Linear goes in a direction (`to right`, `45deg`), radial from a center, conic around it (that's a ready pie chart).

Put two colors at the **same** point and you get a sharp edge, hence stripes:

```css
.stripes {
  background: repeating-linear-gradient(45deg, gold 0 10px, black 10px 20px);
}
```

## Several layers

Backgrounds are listed with commas, the **first is on top**. The classic use is darkening a photo so that text is readable:

```css
.hero {
  background:
    linear-gradient(rgb(0 0 0 / 60%), rgb(0 0 0 / 60%)),
    url("city.jpg") center / cover;
}
```

## Gradient text

```css
h1 {
  background: linear-gradient(90deg, tomato, purple);
  background-clip: text;
  color: transparent;
}
```
