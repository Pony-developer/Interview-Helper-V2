In a **single-page application** (SPA) following a link doesn't load a new page: JavaScript changes the address and redraws a part of the screen. Two browser tools make it possible.

## URL: take addresses apart properly

```js
const url = new URL("https://shop.ua/goods/7?color=red&size=M#reviews");
console.log(url.pathname, url.hash);            // /goods/7 #reviews
console.log(url.searchParams.get("color"));     // red
url.searchParams.set("color", "navy blue");
console.log(url.search);                        // ?color=navy+blue&size=M
console.log(new URL("../cart", "https://shop.ua/goods/7").href); // https://shop.ua/cart
```

It encodes special characters itself. Never build addresses with `"?q=" + text`: a `&` in the text will break everything.

## History API

```js
history.pushState({ page: 2 }, "", "/goods?page=2");  // a new address without a reload
window.addEventListener("popstate", (event) => {      // Back or Forward was pressed
  render(location.pathname, event.state);
});
```

`pushState` adds an entry, `replaceState` replaces the current one (for example, on every letter in a search box). Note that `pushState` doesn't fire `popstate`: redraw yourself.

## A router in three steps

1. Catch clicks on links: `event.preventDefault()` and `pushState`. Leave alone clicks with Ctrl, links to other sites and `download`.
2. Find a route by the address: `/goods/:id` → a component and `{ id: "7" }`.
3. Draw it, scroll up, set `document.title` and move the focus, so that a screen reader notices the change.

The server must answer **any** address with the same `index.html`, otherwise refreshing `/goods/7` gives a 404.

## Keep state in the address

Filters, a page number, an open tab: all of that is better in the URL than in a variable. Then the link can be shared, saved and refreshed, and the Back button works.

## SPA or ordinary pages?

| | SPA | Pages from a server |
| --- | --- | --- |
| First load | slower: JavaScript first | faster |
| Moving around | instant | reloading |
| Search engines | harder | easy |

Modern frameworks (Next.js, Nuxt, SvelteKit) combine both: the first page comes ready from the server, and then it works as an SPA.
