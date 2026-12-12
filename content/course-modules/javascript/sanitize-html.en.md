A comment editor allows a little formatting. A parsed comment is given as a tree: text is a string, and an element is `{ tag, attrs, children }`. Write `sanitize(nodes)`, which returns safe HTML:

- allowed tags: `b`, `i`, `p`, `ul`, `li`, `a`, `br`; any other tag is dropped, but its children are kept;
- the tags `script` and `style` are dropped **with** their content;
- the only allowed attribute is `href` on `a`, and only with `http:`, `https:` or `mailto:` (check it with `new URL`); a link always gets `rel="nofollow noopener"`;
- text and attribute values are escaped (`&`, `<`, `>`, `"`); `br` has no closing tag.

## Expected output

```text
<p>Hi <b>&lt;you&gt;</b>!</p><a rel="nofollow noopener">click</a><a href="https://x.ua/?a=1&amp;b=&quot;2&quot;" rel="nofollow noopener">docs</a><a rel="nofollow noopener">sneaky</a><i>kept</i><br><a href="mailto:hi@x.ua" rel="nofollow noopener">mail</a>
```
