## template: a blank

```html
<template id="row">
  <tr><td class="name"></td><td class="price"></td></tr>
</template>
```

The browser parses the content but doesn't show it, load its pictures or run its scripts. JavaScript clones it as many times as needed:

```js
const row = document.querySelector("#row").content.cloneNode(true);
row.querySelector(".name").textContent = "Tent";
table.tBodies[0].append(row);
```

It's safer than `innerHTML`: data get in as text.

## Your own elements

A name **with a hyphen** is reserved for you: `<user-card>`. Before a script describes it, it's an ordinary inline element; that's why what's inside must make sense by itself.

## Shadow DOM and slots

A component hides its insides in a *shadow tree*: page styles don't get in, its own don't get out. `<slot>` is a hole for the content:

```html
<user-card>
  <template shadowrootmode="open">
    <style>h3 { color: teal }</style>
    <h3><slot name="title">No name</slot></h3>
    <slot></slot>
  </template>

  <span slot="title">Olena</span>
  <p>A developer from Kyiv</p>
</user-card>
```

`shadowrootmode` (*declarative shadow DOM*) works even without JavaScript. The content with `slot="title"` gets into the slot of that name, the rest into the nameless one. The text inside `<slot>` is the default.

## data-*

Your data for scripts and styles:

```html
<li data-id="42" data-in-stock="true">Tent</li>
```

In JavaScript: `li.dataset.id`, `li.dataset.inStock`. In CSS: `[data-in-stock="true"]`. Don't hide anything secret there, and nothing important for people: it isn't visible.
