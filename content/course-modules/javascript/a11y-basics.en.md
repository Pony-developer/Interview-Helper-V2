Not everybody uses a mouse and eyes. People navigate with a keyboard, a screen reader that speaks the page aloud, voice commands, a magnifier, a switch. Accessibility (a11y) is making a page work for all of them. In many countries it's also required by law, and it helps everyone: a keyboard user in a hurry, a person with a broken arm, a phone in the sun.

## HTML does most of the work

A `<button>` can already be focused, pressed with Enter and Space, and announced as "button". A `<div onclick>` can't do any of that. The first rule is: **use the native element**.

| Instead of | Use |
| --- | --- |
| `<div onclick>` | `<button>` |
| `<span>` with a link | `<a href>` |
| a custom dropdown | `<select>`, if it's enough |
| a custom pop-up | `<dialog>` |
| an icon without text | `<button aria-label="Close">` |

## Where JavaScript breaks accessibility

1. **Clickable non-buttons.** Use buttons and links.
2. **Lost focus.** After a dialog closes, after a page changes in an SPA, after an element is removed: the focus must go somewhere sensible, or the keyboard user is lost.
3. **Silent changes.** "Saved", "3 results", an error: a screen reader doesn't see them unless they are in a live region.
4. **Keyboard traps.** A widget that the Tab key can't leave.
5. **Hidden focus.** `outline: none` without a replacement.

## Live regions

```html
<p role="status" aria-live="polite" id="status"></p>
```

```js
status.textContent = "Saved";  // the screen reader says it when it's free
```

Use `aria-live="assertive"` (or `role="alert"`) only for urgent errors: it interrupts.

## ARIA: the first rule of ARIA

ARIA attributes describe roles and states (`aria-expanded`, `aria-selected`, `aria-current`) but **add no behaviour**: `role="button"` won't make a `<div>` react to Enter. If there's a native element, use it instead of ARIA. When you do need a complex widget (tabs, a combobox, a tree), follow the patterns of the WAI-ARIA Authoring Practices: they say which keys must work.

## Test it

Put away the mouse and go through the main scenario with Tab, Enter, Space, Escape and the arrows. Then turn on a screen reader (NVDA on Windows, VoiceOver on a Mac). Automatic tools such as axe find about a third of the problems: useful, but not enough.
