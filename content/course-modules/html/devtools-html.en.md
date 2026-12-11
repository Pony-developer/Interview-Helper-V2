Press F12. Five things you'll need every day:

| What to find out | Where |
| --- | --- |
| how the browser understood the markup | **Elements**: the DOM tree |
| what's wrong with an element | click the arrow in the corner, then the element |
| what a screen reader hears | **Elements → Accessibility** |
| what was loaded, and what wasn't | **Network**: red lines are errors |
| mistakes and warnings | **Console**, **Issues** |

## Useful tricks

- Double click on a tag or text in *Elements* edits it; F2 edits the element as HTML. It's only until the page is reloaded.
- `$0` in the console is the selected element; `$$("img:not([alt])")` finds all the pictures without `alt`.
- Right click → *Break on → subtree modifications* shows which script changes the element.
- The search in *Elements* (Ctrl+F) understands selectors.
- **Network → Disable cache** and *Slow 4G*: that's how your visitors see the page.
- **Lighthouse** checks speed, accessibility and SEO.

## Three checks by one line

```js
$$("img:not([alt])")                    // pictures with no alt
$$("[id]").filter((e, i, all) =>
  all.findIndex((x) => x.id === e.id) !== i) // repeated ids
$$("h1,h2,h3,h4").map((h) => h.tagName + " " + h.textContent) // the table of contents
```

If *Elements* and *View source* differ, it's either a script or a mistake that the browser has repaired.
