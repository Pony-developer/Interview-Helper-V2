In a big project styles come from many places: a reset, a component library, your own code. Specificity wars start because the library uses strong selectors. **Layers** let you set priorities directly.

```css
@layer reset, library, components, utilities;

@layer library {
  #app .btn.btn { background: gray; }
}

@layer components {
  .btn { background: seagreen; }
}
```

The button is green. The first line sets the order: **later layers win**, and specificity isn't compared between layers at all.

Rules to remember:

- Styles **outside any layer** beat all layers. So you can put a library into a layer and override it with plain CSS.
- The order is set by the **first** mention of a name. Declare the list at the top of the file.
- For `!important` the order is **reversed**: an important style in an early layer beats a later one. This lets a reset protect something.
- Layers can be nested: `@layer components.forms`.

Put a whole file into a layer when importing:

```css
@import url("bootstrap.css") layer(library);
```

Tailwind is built the same way: its layers are `theme, base, components, utilities`, so utilities beat component styles.
