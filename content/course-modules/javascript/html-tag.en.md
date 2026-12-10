Write the tag function `html`:

- fixed parts of the template stay as they are;
- values are escaped: `&`, `<`, `>` and `"` become `&amp;`, `&lt;`, `&gt;` and `&quot;`;
- an **array** value is joined without commas, each element escaped;
- `null`, `undefined` and `false` print nothing.

## Expected output

```text
<h1>&lt;b&gt;&quot;Eve&quot; &amp; co&lt;/b&gt;</h1>
<p>a&gt;bc</p>
<i>0</i>
```
