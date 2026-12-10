Write `toHtml(markdown)`:

- `# ` … `### ` give `<h1>` … `<h3>`;
- consecutive lines beginning with `- ` give `<ul>` with `<li>` inside;
- other consecutive lines make one paragraph `<p>`, joined by a space; an empty line ends it;
- inside: `**bold**` → `<strong>`, `*italic*` → `<em>`, `` `code` `` → `<code>`, `[text](url)` → `<a href="url">`;
- HTML is escaped (`&`, `<`, `>`, and also `"`, so that nobody can break out of `href="..."`), and marks inside `` `code` `` aren't processed;
- a link with an address other than `http://`, `https://` or `/` becomes plain text.

Blocks are separated by a line break.

## Expected output

```text
<h1>Hello, <em>world</em></h1>
<p>First line second <strong>bold</strong> line</p>
<ul><li>one</li><li>two with <code>a &lt; b &amp;&amp; **no**</code></li></ul>
<h3>End</h3>
<p>See <a href="https://x.ua/?a=1&amp;b=2">docs</a> or bad &lt;script&gt;alert(1)&lt;/script&gt; <a href="/&quot; onclick=&quot;steal()">sly</a></p>
```
