## A good focus ring

```css
:focus-visible {
  outline: 3px solid var(--focus, #0f6cbd);
  outline-offset: 2px;
  border-radius: 4px;
}
```

- At least **2px** thick, with a **3:1** contrast against what's around it.
- `outline-offset` separates the ring from the element, so it's visible on any background.
- A two-color ring is visible everywhere: `box-shadow: 0 0 0 2px white, 0 0 0 4px black`.
- Nothing covers it: no `overflow: hidden` on parents that would cut it off.

## High contrast (forced colors)

In Windows' high contrast mode the browser replaces your colors with the user's. Shadows and background images disappear.

```css
@media (forced-colors: active) {
  .card { border: 1px solid CanvasText; }
  .icon { forced-color-adjust: auto; fill: ButtonText; }
  .btn:focus-visible { outline-color: Highlight; }
}
```

System colors (`Canvas`, `CanvasText`, `ButtonText`, `Highlight`, `LinkText`) follow the user's theme. An element drawn only with a background or a shadow becomes invisible: give it a border, even a transparent one.

## Other user wishes

| Query | The user wants |
| --- | --- |
| `prefers-reduced-motion: reduce` | less movement |
| `prefers-contrast: more` | stronger contrast |
| `prefers-reduced-transparency: reduce` | no glass and transparency |
| `prefers-color-scheme: dark` | dark colors |

## Target size and zoom

A target must be at least 24×24px (WCAG 2.2); 44×44 is comfortable. If the icon is smaller, enlarge the clickable area with padding or a pseudo-element:

```css
.icon-btn { position: relative; }
.icon-btn::after { content: ""; position: absolute; inset: -10px; }
```

At 400% zoom the page must work at 320px without horizontal scrolling: another reason for responsive layout.
