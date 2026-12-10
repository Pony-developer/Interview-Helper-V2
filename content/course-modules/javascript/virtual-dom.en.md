Libraries such as React describe a page with ordinary objects. Write two functions:

- `h(tag, props, ...children)` returns `{ tag, props, children }`; `props` may be `null`, nested arrays of children are flattened, and `null`, `undefined` and booleans are dropped;
- `render(node)` turns such an object into an HTML string. Text is escaped (`&`, `<`, `>`); an attribute with `true` is written without a value, with `false` or `null` isn't written; `className` becomes `class`; names starting with `on` are skipped; `br`, `img` and `input` have no closing tag; attribute values have `&` and `"` escaped.

If `tag` is a function, call it with `{ ...props, children }` and render the result.

## Expected output

```text
<ul id="list"><li class="item">tea</li><li class="item">bun &amp; jam</li><li class="item">&lt;3 <b>42</b></li></ul>
<input disabled value="say &quot;hi&quot;">
```
