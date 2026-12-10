## Listening

```js
const onClick = (event) => console.log("clicked", event.target);
button.addEventListener("click", onClick);
button.removeEventListener("click", onClick); // the same function!
```

To remove a listener you need **the same** function object; a new arrow with the same text won't do. Useful options: `{ once: true }`, `{ passive: true }` (promises not to cancel scrolling), `{ signal }`.

## The journey of an event

A click on a nested element goes through three phases:

1. **capture**: from the document down to the target;
2. **target**;
3. **bubble**: back up to the document.

Listeners normally run on the way up. With `{ capture: true }` they run on the way down.

- `event.target` is where it happened (the deepest element);
- `event.currentTarget` is whose listener is running now.

```js
event.stopPropagation();  // don't go further up
event.preventDefault();   // cancel the browser's action: following a link, sending a form
```

These are different things. Use `stopPropagation` rarely: it silently breaks code that listens higher up, such as "close the menu on a click outside". A few events (`focus`, `blur`, `mouseenter`) don't bubble.

## Delegation

A thousand rows don't need a thousand listeners. Put one on their parent:

```js
table.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || !table.contains(button)) return;
  const row = button.closest("tr");
  if (button.dataset.action === "delete") row.remove();
});
```

`closest` is needed because the click may land on an icon inside the button. The benefit: less memory, and rows added later work by themselves.

## Your own events

```js
el.dispatchEvent(new CustomEvent("cart:add", {
  detail: { id: 7 },
  bubbles: true,
}));
document.addEventListener("cart:add", (e) => console.log(e.detail.id));
```

That is how parts of a page can talk without knowing about each other.
