## Створення елементів

```js
const li = document.createElement("li");
li.className = "item";
li.textContent = userInput;        // safe: it is text, not HTML
menu.append(li);                   // to the end
```

| Метод | Куди |
| --- | --- |
| `el.append(x)` / `el.prepend(x)` | всередину, в кінець / на початок |
| `el.before(x)` / `el.after(x)` | зовні, перед / після |
| `el.replaceWith(x)` | замість |
| `el.remove()` | видалити |

Елемент може бути лише в одному місці: повторна вставка його **переміщує**. Копію робить `el.cloneNode(true)`.

## Багато одразу

```js
const fragment = document.createDocumentFragment();
for (const name of names) {
  const li = document.createElement("li");
  li.textContent = name;
  fragment.append(li);
}
menu.append(fragment);   // one insertion instead of a thousand
```

Для складної розмітки є `<template>`: його вміст не показується, а клонується за потреби.

## Розміри та прокручування

| | |
| --- | --- |
| `el.getBoundingClientRect()` | розташування відносно вікна, розмір |
| `offsetWidth` / `clientWidth` | з рамкою / без неї |
| `scrollHeight` | повна висота вмісту |
| `scrollTop` | наскільки прокручено |

Чи список прокручено до кінця? `scrollTop + clientHeight >= scrollHeight - 1`.

Щоб дізнатися, що елемент з'явився на екрані, беріть `IntersectionObserver`, а не подію прокручування. Це швидше, і саме на ньому тримається ліниве завантаження. `ResizeObserver` стежить за розмірами, `MutationObserver` — за змінами в дереві.

## Коли сторінка готова

- `<script defer>` і модулі виконуються після розбору HTML, по порядку.
- `<script async>` — щойно завантажиться, у будь-якому порядку (аналітика).
- `DOMContentLoaded`: дерево готове; `load`: готові й картинки та стилі.

## З чого складається малювання

Стилі → **розмітка** (розміри й розташування) → **малювання** → **компонування**. Зміна `width` запускає все від розмітки, а `transform` чи `opacity` потребують лише останнього кроку. Тому анімації мають уживати саме їх.
