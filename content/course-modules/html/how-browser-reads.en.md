A browser turns the text into a tree of objects, the **DOM** (Document Object Model).

```html
<body>
  <h1>Mars</h1>
  <p>The <em>red</em> planet</p>
</body>
```

```text
body
├── h1
│   └── "Mars"
└── p
    ├── "The "
    ├── em
    │   └── "red"
    └── " planet"
```

CSS styles the nodes of this tree, and JavaScript changes them. Press F12 → *Elements* to see it. That panel shows the **DOM**, and *View source* (Ctrl+U) shows the original text. They can differ.

## Browsers forgive

If you forget a tag, there won't be an error message. The browser guesses:

| You wrote | What the browser made |
| --- | --- |
| `<p>One<p>Two` | two paragraphs |
| `<p><div>Text</div></p>` | an empty `p`, a `div`, another empty `p` |
| `<table><div>` in a table | the `div` is moved **before** the table |
| an unknown tag `<planet>` | an ordinary inline element |

It's kind to the visitor but bad for you: the mistake stays unnoticed until styles or scripts break. So this course checks the markup strictly and demands all the end tags, though the standard lets you omit some (`</p>`, `</li>`).

## Block and inline

By default some elements start on a new line and take the full width (`h1`, `p`, `div`, `ul`): they're **block**. Others flow inside the text (`a`, `strong`, `em`, `span`): they're **inline**. The rule: an inline element or a paragraph can't contain blocks. `<a>` is an exception: a link may wrap a whole card.
