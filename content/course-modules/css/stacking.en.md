Who's on top when elements overlap? By default, whoever is later in the HTML, and positioned elements are above ordinary ones. `z-index` changes that, but it works **only** for positioned elements and for flex and grid items.

## Why z-index: 9999 doesn't help

```html
<div class="a"><div class="modal">z-index: 9999</div></div>
<div class="b">z-index: 2</div>
```

```css
.a { position: relative; z-index: 1; }
.modal { position: absolute; z-index: 9999; }
.b { position: relative; z-index: 2; }
```

`.b` is on top of the modal! Elements with `z-index` form a **stacking context**, like a folder. The modal is sheet 9999, but **inside folder 1**, and folder 1 lies under folder 2. Nothing in folder 1 can rise above folder 2.

## What creates a context

- `position: relative` or `absolute` with `z-index` other than `auto`;
- `position: fixed` or `sticky`, always;
- a flex or grid item with `z-index`;
- `opacity` less than 1;
- `transform`, `filter`, `backdrop-filter`, `clip-path`, `mask`, `mix-blend-mode`;
- `will-change` with one of these; `contain: paint`;
- `isolation: isolate`, which does nothing else and is made for this.

That's how an innocent `opacity: 0.99` or a hover `transform` suddenly changes the order.

## How not to suffer

- Use a short scale in variables: `--z-dropdown: 10; --z-modal: 20; --z-toast: 30`.
- Give a component `isolation: isolate`, so its inner `z-index` doesn't get out.
- For modals use `<dialog>` with `showModal()`, and for popups the `popover` attribute. The browser shows them in the **top layer**, above any `z-index`.

## z-index: -1

Puts an element behind its parent's content. The parent needs its own context (`isolation: isolate`), or the element goes behind the parent's background and disappears.
