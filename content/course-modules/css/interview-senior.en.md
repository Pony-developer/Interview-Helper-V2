**How would you build a design system's CSS?**
Two-level tokens: a palette and purposes. Components use only purposes, so a theme is a change of variables. Component settings are custom properties with spare values. Layers: `reset, tokens, base, components, utilities`. Visual tests (screenshots), documentation in Storybook, versions, and rules for removing things.

**How do you speed up the first display?**
Find the cause with Lighthouse first. Then: critical CSS inline, the rest with no delay to rendering; remove unused CSS; preload the main font in WOFF2 with `font-display`; image sizes to avoid CLS; `content-visibility` for long lists.

**Tailwind, CSS Modules or CSS-in-JS: which to choose?**
It depends on the team. Tailwind: fast, small CSS, uniform look, but markup is noisy. CSS Modules: ordinary CSS with isolation, no cost at run time. Run-time CSS-in-JS is convenient for dynamic styles, but is slower and fits server components poorly. For a new React project I'd take Tailwind or Modules.

**How would you move a large project from Bootstrap 3 to a new system?**
Gradually. Put the old CSS into a low layer so the new one wins. Replace it screen by screen, starting with the most visited, with screenshots to compare. Measure the share of the old code. Don't stop new features for a "big rewrite".

**The page lags while scrolling. What do you do?**
Performance panel in DevTools: what takes the time? Long layout: look for reading sizes in a scroll handler. Paint: heavy shadows, `filter`, `backdrop-filter`. A huge DOM: virtualize or use `content-visibility`.

## Live coding

Frequent tasks: center a block, a holy-grail layout, a responsive card grid, a modal, a dropdown, a tooltip, a loader, a triangle, a traffic light, a chessboard. Almost all of them are in this course.

How to behave:

1. Ask about the details: sizes, phones, old browsers, keyboard.
2. Say your plan aloud before you start.
3. A simple working version first, then improve it.
4. Mention what you'd add: focus, long text, reduced motion.
5. Don't know? Say how you'd find out. That's better than guessing.
