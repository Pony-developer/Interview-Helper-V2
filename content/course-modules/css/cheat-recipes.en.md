**A reset to start a project with**

```css
*, *::before, *::after { box-sizing: border-box; }
* { margin: 0; }
body { line-height: 1.5; min-height: 100dvh; }
img, video, svg { display: block; max-width: 100%; height: auto; }
input, button, textarea, select { font: inherit; color: inherit; }
p, h1, h2, h3 { overflow-wrap: break-word; }
h1, h2, h3 { text-wrap: balance; line-height: 1.2; }
```

**Ellipsis: one line / several lines**

```css
.one { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.many { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
```

**Only for screen readers**

```css
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
```

**The whole card is clickable**

```css
.card { position: relative; }
.card a::after { content: ""; position: absolute; inset: 0; }
```

**Space between all children**

```css
.flow > * + * { margin-top: 1em; }
```

**A fluid font**

```css
h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3.5rem); }
```

**A dark theme**

```css
:root { color-scheme: light dark; --bg: light-dark(white, #111); }
```

**Less motion**

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

**Find what's too wide**

```css
* { outline: 1px solid red; }
```
