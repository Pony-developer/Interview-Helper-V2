Завантажуючи HTML, браузер будує з нього дерево об'єктів — **DOM** (Document Object Model). JavaScript змінює дерево, а браузер перемальовує сторінку.

```html
<ul id="menu">
  <li class="item">Tea</li>
  <li class="item" data-price="55">Coffee</li>
</ul>
```

## Пошук елементів

```js
const menu = document.getElementById("menu");
const first = document.querySelector("#menu .item");      // the first match
const all = document.querySelectorAll("#menu .item");     // all matches
const card = first.closest("ul");     // the nearest ancestor (or itself)
console.log(first.matches(".item"));  // true
```

`querySelectorAll` дає **статичний** список: подальші зміни сторінки в ньому не видно. `getElementsByClassName` дає **живу** колекцію, яка змінюється сама, і в циклах це небезпечно.

## Переміщення деревом

| Лише елементи | Усі вузли, зокрема текст і коментарі |
| --- | --- |
| `children`, `firstElementChild` | `childNodes`, `firstChild` |
| `nextElementSibling` | `nextSibling` |
| `parentElement` | `parentNode` |

Зазвичай потрібен лівий стовпець: пробіли й нові рядки в HTML — теж текстові вузли.

## Читання і зміна

```js
first.textContent = "Green tea";         // text: always safe
first.innerHTML = "<b>Green</b> tea";    // HTML: dangerous with other people's data
first.classList.add("active");
first.classList.toggle("hidden", false);
first.style.color = "green";             // better: switch a class
console.log(all[1].dataset.price);       // "55", from data-price
```

## Атрибути та властивості

**Атрибут** — те, що написано в HTML. **Властивість** — поле об'єкта DOM. Зазвичай вони узгоджені, але не завжди:

- `input.value` — поточний текст, `getAttribute("value")` — початковий;
- `a.href` — повна адреса, а атрибут — як написано;
- `checkbox.checked` — булеве, а атрибут — рядок або його немає.

Працюйте з властивостями, а атрибути беріть для `data-*`, `aria-*` та незвичних імен.
