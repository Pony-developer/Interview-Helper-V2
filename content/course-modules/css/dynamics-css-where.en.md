A Dynamics developer writes CSS in a few very different places, and each has its own rules.

| Place | Can you use your own CSS? |
| --- | --- |
| HTML web resource | yes, it's your own page in a frame |
| PCF control | yes, but it shares the page with the form |
| Power Pages | yes, the whole site |
| Model-driven form itself | **no**, only themes |
| Canvas app | no; only inline styles in the *HTML text* control |
| Emails and templates | inline styles only |

## Don't restyle the form

It's tempting to find a field in DevTools and recolor it from a form script through `parent.document`. Don't. The form's HTML and classes aren't a public API: Microsoft changes them with no warning, and it's officially **unsupported**. It will break with the next update, and you'll be to blame.

Supported ways:

- app **themes** and the header colors;
- column **formatting** and icons in views;
- a PCF control in place of the field;
- a web resource next to it.

## HTML web resources

The page opens in an iframe, so styles from the form don't reach it and yours don't leak out. Put CSS into a separate web resource and link it by a relative path:

```html
<link rel="stylesheet" href="../styles/panel.css">
```

The name of a web resource may contain slashes, such as `new_/styles/panel.css`, and they work like folders.

What to think about:

- the form gives the frame **any width**: 300px in a side column, 1200px in a wide one. Build it responsive;
- `body { margin: 0 }`, otherwise there's an extra 8px frame;
- use `"Segoe UI", sans-serif` so that it looks native;
- the frame has a fixed height: let the inside scroll.
