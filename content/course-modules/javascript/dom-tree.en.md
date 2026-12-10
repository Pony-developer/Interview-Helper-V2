When a browser loads HTML, it builds a tree of objects out of it: the **DOM** (Document Object Model). JavaScript changes the tree, and the browser redraws the page.

```html
<ul id="menu">
  <li class="item">Tea</li>
  <li class="item" data-price="55">Coffee</li>
</ul>
```

## Finding elements

```js
const menu = document.getElementById("menu");
const first = document.querySelector("#menu .item");      // the first match
const all = document.querySelectorAll("#menu .item");     // all matches
const card = first.closest("ul");     // the nearest ancestor (or itself)
console.log(first.matches(".item"));  // true
```

`querySelectorAll` gives a **static** list: later changes of the page aren't reflected. `getElementsByClassName` gives a **live** collection that changes by itself, which is risky in loops.

## Moving around

| Elements only | All nodes, including text and comments |
| --- | --- |
| `children`, `firstElementChild` | `childNodes`, `firstChild` |
| `nextElementSibling` | `nextSibling` |
| `parentElement` | `parentNode` |

Usually you need the left column: spaces and line breaks in HTML are text nodes too.

## Reading and changing

```js
first.textContent = "Green tea";         // text: always safe
first.innerHTML = "<b>Green</b> tea";    // HTML: dangerous with other people's data
first.classList.add("active");
first.classList.toggle("hidden", false);
first.style.color = "green";             // better: switch a class
console.log(all[1].dataset.price);       // "55", from data-price
```

## Attributes and properties

An **attribute** is what is written in HTML. A **property** is a field of the DOM object. Usually they are in sync, but not always:

- `input.value` is the current text, `getAttribute("value")` is the initial one;
- `a.href` is the full address, the attribute is as written;
- `checkbox.checked` is a boolean; the attribute is a string or is missing.

Work with properties; take attributes for `data-*`, `aria-*` and unusual names.
