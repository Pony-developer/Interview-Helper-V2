Read the question, answer aloud, then compare.

**What is HTML?**
A markup language: it describes the structure and meaning of a page's content. The browser turns it into the DOM tree. The look is CSS, the behavior is JavaScript.

**Why is `<!DOCTYPE html>` needed?**
It turns on the standards mode. Without it the browser goes into quirks mode and imitates old mistakes: for example, it counts the sizes of blocks differently.

**What are block and inline elements?**
A block one starts on a new line and takes the full width (`div`, `p`, `h1`). An inline one flows in the text (`span`, `a`, `strong`). In the standard there are now content categories (flow, phrasing, interactive…), and block or inline is a matter of `display` in CSS.

**What is semantics and why?**
Choosing a tag by meaning. It gives accessibility (roles, keyboard), SEO, readable code, and works in reading mode and in voice assistants.

**`<strong>` and `<b>`? `<em>` and `<i>`?**
`strong` is importance, `em` is a stress that changes the meaning. `b` and `i` only stand out from the text.

**What are void elements?**
Those with no content or end tag: `img`, `br`, `hr`, `input`, `meta`, `link`.

**What is `alt` for? When is it empty?**
A text instead of a picture: for screen readers, when the picture didn't load, for search engines. Empty for decoration.

**How does `id` differ from `class`?**
`id` is unique on a page: anchors, `label for`, ARIA. `class` can be on many elements, and one element may have several.

**GET or POST in a form?**
GET puts the data in the address: for search and filters. POST, in the body: for changes and secrets.

**How do you connect a label with a field?**
`<label for="id">` or the field inside the `label`. A click on the text focuses the field, and the screen reader says its name.

**Where do you put `<script>`?**
In `head` with `defer`: it loads in parallel, runs after the parsing, in order.

**What is `data-*`?**
Own data attributes; in JavaScript `dataset`, in CSS `[data-x]`.
