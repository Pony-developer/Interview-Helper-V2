## template: заготовка

```html
<template id="row">
  <tr><td class="name"></td><td class="price"></td></tr>
</template>
```

Браузер розбирає вміст, але не показує його, не завантажує картинок і не виконує скриптів. JavaScript клонує його скільки треба разів:

```js
const row = document.querySelector("#row").content.cloneNode(true);
row.querySelector(".name").textContent = "Tent";
table.tBodies[0].append(row);
```

Це безпечніше за `innerHTML`: дані потрапляють як текст.

## Власні елементи

Назви **з дефісом** зарезервовано для вас: `<user-card>`. Доки скрипт його не описав, це звичайний рядковий елемент; тому його вміст має бути зрозумілий сам по собі.

## Shadow DOM і слоти

Компонент ховає нутрощі в *тіньовому дереві*: стилі сторінки туди не потрапляють, а його власні не виходять назовні. `<slot>` — отвір для вмісту:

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

`shadowrootmode` (*declarative shadow DOM*) працює навіть без JavaScript. Вміст зі `slot="title"` потрапляє в слот із цією назвою, решта — у безіменний. Текст усередині `<slot>` — типовий.

## data-*

Ваші дані для скриптів і стилів:

```html
<li data-id="42" data-in-stock="true">Tent</li>
```

У JavaScript: `li.dataset.id`, `li.dataset.inStock`. У CSS: `[data-in-stock="true"]`. Не ховайте там таємниць і нічого важливого для людей: цього не видно.
