Read the question, answer **aloud**, then compare. A good answer has three parts: what it is, why it's needed, an example from your work.

**What is the box model?**
Each element is a box: content, padding, border, margin. By default `width` sets only the content. With `box-sizing: border-box` it includes padding and border, which is easier to calculate.

**How is specificity calculated?**
Three numbers: ids, classes (with attributes and pseudo-classes), tags. They're compared from left to right. `style` is stronger than selectors, `!important` is stronger than everything, and when equal the later rule wins.

**`display: none`, `visibility: hidden`, `opacity: 0`: what's the difference?**
The first one removes the element from the layout. The second leaves an empty place and can't be clicked. The third leaves the place and **can** be clicked.

**`block`, `inline`, `inline-block`?**
A block takes a whole line and accepts sizes. Inline goes along with the text and ignores width and height. Inline-block goes along with the text but accepts sizes.

**What values does `position` have?**
`static`; `relative`, moved from its own place; `absolute`, from the nearest positioned ancestor; `fixed`, from the window; `sticky`, sticks while scrolling.

**`rem` or `em`?**
`rem` is relative to the root's font size, `em` to the element's own. I use `rem` for fonts, so that they respect the user's settings and don't multiply when nested, and `em` for padding that grows along with the text.

**How do you center a div?**
`display: grid; place-items: center` on the parent. Or flex with `justify-content` and `align-items`. Or `position: absolute` with `inset: 0; margin: auto` and a size.

**Flexbox or Grid?**
Flex for one direction, where sizes come from the content: a menu, buttons. Grid for two, where I set the structure: a page, cards. Often both together.

**What's a pseudo-class and a pseudo-element?**
A pseudo-class is a state or position of an element (`:hover`, `:first-child`), one colon. A pseudo-element is a part of it (`::before`, `::first-line`), two colons.

**Why do you need `<meta name="viewport">`?**
Without it a phone lays the page out for about 980px and shrinks it.

**What is collapsing margins?**
Vertical margins of neighboring blocks, or of a parent and its child, join into one, the larger. It doesn't happen in flex or grid.
