Put the mouse away and try to use your site:

| Key | Does |
| --- | --- |
| Tab / Shift+Tab | the next / previous interactive element |
| Enter | presses a link or a button |
| Space | presses a button, switches a checkbox, scrolls |
| arrows | radios, lists, sliders |
| Esc | closes a window |

The order of Tab is the order of **elements in the code**. If CSS has moved them (`order`, `absolute`), the focus will jump around the page.

## tabindex

| Value | Meaning |
| --- | --- |
| `0` | gets into the order of Tab |
| `-1` | doesn't get into it, but a script can call `focus()` |
| `1` and more | goes first; **don't use it**: it breaks the order of the whole page |

Links, buttons and fields are in the order by themselves. `tabindex="0"` is only for homemade widgets and scrollable blocks. Text doesn't need it: a screen reader reads it anyway.

## Hiding

| How | Eyes | Screen reader | Focus |
| --- | --- | --- | --- |
| `hidden`, `display: none` | no | no | no |
| `visibility: hidden` | no | no | no |
| `aria-hidden="true"` | **yes** | no | **yes!** |
| the class `.sr-only` | no | **yes** | yes |
| `inert` | yes | no | no |
| `opacity: 0` | no | **yes** | **yes!** |

Never put `aria-hidden` on something that can be focused: the person will get to "nothing".

## Skip link

```html
<body>
  <a href="#main" class="skip">Skip to content</a>
  <header>…</header>
  <main id="main" tabindex="-1">…</main>
</body>
```

It's invisible until it gets the focus. `tabindex="-1"` lets `main` accept the focus.
