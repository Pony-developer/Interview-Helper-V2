JavaScript знаходить елементи за селекторами. Дайте йому гачки, що не зникнуть разом із дизайном:

| Гачок | Для чого |
| --- | --- |
| `id` | один конкретний елемент, `<label for>`, якорі |
| `class` | стилі |
| `data-*` | дані та дії для скриптів |
| `name` | поля форми: `form.elements.email` |

Якщо клас потрібен лише скрипту, назвіть його `js-…` або візьміть `data-action`.

## Скрипти на сторінці

```html
<script src="app.js" defer></script>          <!-- файл -->
<script type="module" src="main.js"></script> <!-- модуль: працює import -->
<script>console.log("inline")</script>        <!-- просто тут -->
<script type="application/json" id="settings">{"lang": "en"}</script>
```

- `<script>` із `src` ігнорує код усередині.
- Модуль відкладений сам по собі, виконується раз і має власну область видимості.
- `<script nomodule>` — для браузерів, старших за 2018 рік.
- Невідомий `type` не виконується: так передають дані.

```html
<script type="importmap">
{ "imports": { "lodash": "/vendor/lodash.js" } }
</script>
```

*Import map* каже, де шукати `import "lodash"`. Вона має стояти **перед** модулями.

## Обробники

`onclick="…"` в HTML працює, але змішує шари, несумісний із CSP і вміщує лише один обробник. Краще `addEventListener` у файлі.

## Без JavaScript

`<noscript>` показують лише тоді, коли скрипти вимкнено. Але частіше скрипти просто не завантажуються. Вихід — *progressive enhancement*: спершу форма й посилання, що працюють самі, потім JavaScript, що робить їх приємнішими.
