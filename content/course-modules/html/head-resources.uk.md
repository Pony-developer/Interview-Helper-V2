```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tents — Space Club</title>
  <meta name="description" content="Light tents for two: 12 models from 900 grams.">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/css/style.css">
  <script src="/js/app.js" defer></script>
</head>
```

## Стилі

`<link rel="stylesheet" href="…">` під'єднує файл CSS. Це порожній елемент, без закривного тега. Кілька файлів застосовуються по черзі. Для кількох правил є `<style>` просто в `head`.

## Скрипти

`<script src="…"></script>` **потребує** закривного тега, хоч він і порожній.

| | Завантаження | Виконання |
| --- | --- | --- |
| `<script src>` | зупиняє читання сторінки | одразу |
| `<script src async>` | паралельно | щойно надійде, у будь-якому порядку |
| `<script src defer>` | паралельно | коли прочитано всю сторінку, по черзі |

Скрипт без жодного з цих слів у `head` блокує сторінку й не знаходить елементів, що нижче. `defer` розв'язує обидві проблеми, тож це звичайний вибір. `type="module"` відкладений сам по собі.

## Піктограма

`<link rel="icon">` — картинка на вкладці. SVG чіткий у будь-якому розмірі; для домашнього екрана iPhone додайте `<link rel="apple-touch-icon" href="/icon-180.png">`.

## Опис

`<meta name="description">` не впливає на місце в пошуку, але часто стає текстом під посиланням. Одне-два речення, різні на кожній сторінці.

## Чого в head не кладуть

Нічого видимого. Перший же `<p>` чи `<div>` у `head` змусить браузер закрити його й відкрити `body`.
