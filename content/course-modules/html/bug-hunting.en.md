In the next exercises the markup is already written, but it has mistakes. The checklist says what must work; what exactly is broken, you find yourself.

A plan of search:

1. **Validator.** Press "Check the markup": unclosed tags, crossed tags and repeated ids are found first, with the line number.
2. **Preview.** What's missing on the page? What's where it shouldn't be?
3. **The tree.** Who's whose child? Indents lie, tags don't.
4. **Attributes.** A missing quote "eats" everything to the next quote.
5. **Out loud.** Read the page as a screen reader would.

Typical symptoms:

| You see | Look for |
| --- | --- |
| half of the page is bold or a link | an unclosed `<strong>` or `<a>` |
| a piece of the page has vanished | an unclosed comment, quote, `<select>`, `<textarea>`, `<title>` |
| text is above the table, though in the code it's inside | text outside the cells |
| a paragraph "doesn't contain" a list | a block inside `<p>` |
| a click on the label does nothing | `for` doesn't match `id` |
| only one value arrives instead of three | the same or missing `name` |
| all the radios are chosen at once | different `name`s |
