## Quotes

```html
<blockquote cite="https://example.com/speech">
  <p>That's one small step for a man, one giant leap for mankind.</p>
</blockquote>
<p>— Neil Armstrong, <cite>Apollo 11</cite></p>
```

- `<blockquote>` is a long quote. `cite` is the address of the source; it isn't shown.
- `<q>` is a short quote inside a sentence. The browser adds the quotation marks itself according to `lang`, so don't type them.
- `<cite>` is the **title** of a work: a book, a film, an article. Not the author.

The author isn't a part of the quote, so they go outside the `blockquote`. Often all of it is wrapped in `<figure>` with a `<figcaption>`.

## Code

```html
<p>Press <kbd>Ctrl</kbd> + <kbd>S</kbd>.</p>
<p>The function <code>sum()</code> prints <samp>42</samp>.</p>
<pre><code>const a = 1;
const b = 2;</code></pre>
```

| Tag | What it is |
| --- | --- |
| `<code>` | a piece of code |
| `<kbd>` | what is typed or pressed |
| `<samp>` | what the program answered |
| `<var>` | a variable in a formula |
| `<pre>` | keeps spaces and line breaks |

For several lines, `<pre><code>`: `pre` keeps the lines, `code` gives the meaning. Remember that `<` inside is `&lt;`, and that spaces before the first line are also kept.

## Contacts

`<address>` is the contact information of the **author** of the page or the nearest article: an email, a phone, a place. Any other address (say, a shop's customer's) is an ordinary `<p>`.
