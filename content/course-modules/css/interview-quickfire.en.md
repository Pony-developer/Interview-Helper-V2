Cover the right column and answer in one sentence. If you hesitate, go back to the module.

| Question | Answer |
| --- | --- |
| What does CSS stand for? | Cascading Style Sheets |
| `class` or `id` for styles? | `class`: reusable and weak |
| Which is stronger, 1 id or 20 classes? | The id |
| What beats `style=""`? | `!important` |
| What does `*` add to specificity? | Nothing |
| How does `:is()` differ from `:where()`? | `:where()` has zero specificity |
| The default `box-sizing`? | `content-box` |
| The default `position`? | `static` |
| The default `flex-direction`? | `row` |
| The default `align-items` in flex? | `stretch` in effect (`normal`) |
| The default `animation-duration`? | `0s` |
| Is `opacity` inherited? | No, but it affects the whole content |
| Is `color` inherited? | Yes |
| What is `1fr`? | A share of the free space in a grid |
| What is `1rem`? | The font size of `html`, usually 16px |
| What is `1ch`? | The width of the character `0` |
| `padding-top: 10%` is 10% of what? | Of the width of the containing block |
| `translateX(100%)` is 100% of what? | Of its own width |
| How do you remove a list's bullets? | `list-style: none` |
| How do you hide from eyes only? | A `.visually-hidden` class |
| How do you get an ellipsis? | `nowrap` + `overflow: hidden` + `text-overflow: ellipsis` |
| What's needed for `::before`? | `content` |
| Why doesn't `width` work on a `span`? | It's inline |
| Why doesn't `z-index` work? | The element isn't positioned, or it's in a low stacking context |
| Why doesn't `height: 100%` work? | The parent's height isn't set |
| How do you stop margins collapsing? | `display: flow-root`, flex or grid on the parent |
| How do you keep a picture's proportions? | `height: auto` or `object-fit` |
| How do you push the last item to the right? | `margin-left: auto` |
| How do you stretch over all the columns? | `grid-column: 1 / -1` |
| A responsive grid in one line? | `repeat(auto-fit, minmax(200px, 1fr))` |
| Why `min-width: 0`? | So that a flex item can shrink below its content |
| What's cheapest to animate? | `transform` and `opacity` |
| What keeps the last frame? | `animation-fill-mode: forwards` |
| How do you turn off motion on request? | `prefers-reduced-motion` |
| How do you detect the dark theme? | `prefers-color-scheme: dark` |
| How do you select a parent? | `:has()` |
| How do you ask about the parent's size? | `@container` |
| How do you check for support? | `@supports` |
| How do you load a font without a flash of nothing? | `font-display: swap` |
| The minimum contrast of text? | 4.5:1 |
