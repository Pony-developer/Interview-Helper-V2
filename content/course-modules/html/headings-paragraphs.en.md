## Headings

There are six levels, from `<h1>` to `<h6>`. The level is the place in the **table of contents**, not the size of the letters:

```html
<h1>Mars</h1>
<h2>Surface</h2>
<h3>Mountains</h3>
<h3>Canyons</h3>
<h2>Atmosphere</h2>
```

```text
Mars
├── Surface
│   ├── Mountains
│   └── Canyons
└── Atmosphere
```

- One `h1` per page: what the page is about.
- Don't skip levels going down: after `h2` comes `h3`, not `h4`. Going up, you may jump: after `h4`, a new section with `h2` is fine.
- If the letters are too big, that's a question for CSS.

Two thirds of screen reader users find their way around a page by headings. A bold paragraph isn't a heading for them.

## Paragraphs

`<p>` is a thought in one or several sentences. It can't contain blocks: lists, headings or other paragraphs.

An empty `<p></p>` or `<br><br>` for a gap is a mistake: gaps are made in CSS.

## Line breaks and rules

- `<br>` breaks the line where the break is a **part of the content**: a poem, a postal address.
- `<hr>` is a change of topic, like three stars in a book. It isn't just a line.
- `<wbr>` is a place where a long word **may** be broken.
- `<pre>` keeps all the spaces and line breaks.
- `&nbsp;` is a space that doesn't break: `100&nbsp;km`.
