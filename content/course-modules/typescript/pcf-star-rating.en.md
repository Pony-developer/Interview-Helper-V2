Build the logic of a PCF field control: a star rating bound to a whole number column. The PCF typings are replaced by small stand-ins at the top, and the "form" is a test harness at the bottom; `container.text` plays the part of the DOM. Implement `StarRating`:

- `init`: keep the container and `notifyOutputChanged`;
- `updateView(context)`: read the value (`raw` may be `null`), `maxStars` (5 when `null`) and `mode.isControlDisabled`, then render;
- `select(stars)`: the user clicked a star. Ignore it when the control is disabled. Otherwise round, clamp between 1 and `maxStars`, store, render and call `notifyOutputChanged()`;
- `getOutputs()`: `{ value }`, with `undefined` for an empty rating;
- `destroy()`: clear the container;
- rendering: `★` for each filled star, `☆` for the rest, then ` (not rated)` when the value is `null`, or ` (read-only)` when disabled.

## Expected output

```text
★★★☆☆
notify -> { value: 4 }
★★★★☆
notify -> { value: 5 }
★★★★★
☆☆☆ (not rated) { value: undefined }
★★☆☆☆ (read-only) { value: 2 }
""
```
