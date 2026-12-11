A web page is built from three languages. **HTML** says what is on the page: a heading, a paragraph, a button. **CSS** says how it looks: colors, sizes, positions. **JavaScript** says how it behaves.

CSS stands for *Cascading Style Sheets*. A stylesheet is a list of **rules**:

```css
h1 {
  color: teal;
  font-size: 32px;
}
```

Read it aloud: "find every `h1`, make its text teal and 32 pixels tall".

| Part | In the example | Name |
| --- | --- | --- |
| who to style | `h1` | selector |
| what to change | `color` | property |
| how | `teal` | value |
| property and value | `color: teal;` | declaration |

## Three ways to add CSS

**1. A separate file**, the normal way. One file styles the whole site, and the browser caches it.

```html
<link rel="stylesheet" href="style.css">
```

**2. A `<style>` element** inside the page. Handy for small experiments and emails.

**3. A `style` attribute** on one element: `<p style="color: red">`. It can't be reused and is hard to override, so avoid it.

## The browser already has styles

Why is `h1` big and bold before you write anything? Every browser has its own default sheet, the **user agent stylesheet**. That's also where the 8px margin around the page and the blue of links come from. Your rules go on top of it.

## How the practices work

In each practice of this course you get a page's HTML (open it above the editor) and write CSS for it. The preview changes as you type. When it looks right, press **Check the page**: the browser measures the result, so any CSS that gets there counts.
