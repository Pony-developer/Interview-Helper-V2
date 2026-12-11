About one person in six has a disability. And everyone has situations: a broken arm, bright sun on the screen, a sleeping baby in their arms. *Accessibility* (a11y: "a", 11 letters, "y") means that the page works for all of them.

| Person | How they use a page | What they need from HTML |
| --- | --- | --- |
| blind | listens to a screen reader | headings, alt, labels, landmarks |
| sees poorly | zooms to 400% | no prohibition of zoom |
| can't use a mouse | Tab, Enter, arrows | real buttons and links, visible focus |
| deaf | reads | captions |
| has dyslexia | reads slowly | short paragraphs, lists |

The international standard is **WCAG**, level AA; in the EU accessibility is required by law.

## The accessibility tree

From the DOM the browser builds one more tree: every element in it has

- a **role**: button, link, heading;
- a **name**: "Search";
- a **state**: pressed, expanded, invalid;
- a **value**: 50%.

```html
<button disabled>Save</button>
<!-- role: button, name: "Save", state: unavailable -->

<div class="btn">Save</div>
<!-- nothing: just text -->
```

You can see it in DevTools: *Elements → Accessibility*.

## Where the name comes from

In the order of strength: `aria-labelledby` → `aria-label` → the native way (`<label>`, `alt`, `<caption>`, `<legend>`, the text of a button) → `title`.

## The first rule

A native element is already accessible: `<button>` can be focused, pressed with Enter and Space, switched off. To do the same with a `<div>`, you need `role`, `tabindex`, two key handlers and `aria-disabled`. So take the right tag, and 80% of the work is done.
