To understand events, write them yourself. The class `Node2` (an element) has `name`, `parent` and the methods:

- `on(type, fn, { capture = false, once = false } = {})`;
- `dispatch(type)`: creates an event with `type`, `target`, `currentTarget`, `defaultPrevented` and the methods `stopPropagation()` and `preventDefault()`. It goes through the capture phase (from the root down), then bubbles (from the target up). On the target itself, capture listeners run first. Returns `!event.defaultPrevented`.

`stopPropagation` lets the remaining listeners **of the same element and phase** finish.

## Expected output

```text
capture page <- item
item item <- item
once list <- item
bubble page <- item
true
---
capture page <- item
item item <- item
false
--- true
```
