Several rules often set the same property of the same element. The **cascade** picks the winner. It compares the rules step by step and stops at the first difference:

1. **Importance and origin.** A `!important` declaration beats a normal one; your styles beat the browser's.
2. **Layers.** Styles outside `@layer` beat layered ones; a later layer beats an earlier one.
3. **Specificity.** The more specific selector wins.
4. **Order.** The last one wins.

```css
p { color: blue; }
p { color: green; }
```

Same specificity, so the later rule wins: green.

## Specificity

Count three numbers in a selector: **(ids, classes, tags)**.

| Selector | ids | classes | tags |
| --- | --- | --- | --- |
| `p` | 0 | 0 | 1 |
| `.note` | 0 | 1 | 0 |
| `p.note:hover` | 0 | 2 | 1 |
| `nav ul li a` | 0 | 0 | 4 |
| `#menu a` | 1 | 0 | 1 |

Attributes and pseudo-classes count as classes; pseudo-elements count as tags; `*` and combinators count as nothing.

Compare from left to right, like version numbers: one class beats a hundred tags, and one id beats a hundred classes. They never add up into each other.

`:is()`, `:not()` and `:has()` take the specificity of their strongest argument. `:where()` is always zero, which makes it perfect for defaults that are easy to override.

A `style` attribute beats any selector. `!important` beats even that.

## Why not just use !important

Because the only thing that beats it is another `!important`. Soon half of the file has it and you're back where you started, only worse. Legitimate uses are rare: utility classes like `.hidden`, or overriding a third-party widget.

**Keep specificity low and flat**: one class per selector. Then order decides, and the code is predictable.
