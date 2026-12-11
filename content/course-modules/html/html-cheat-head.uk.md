## Сторінка

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page — Site</title>
    <meta name="description" content="…">
    <link rel="canonical" href="https://site.com/page">
    <link rel="icon" href="/favicon.svg">
    <meta property="og:title" content="…">
    <meta property="og:image" content="https://site.com/og.jpg">
    <link rel="stylesheet" href="/style.css">
    <script src="/app.js" defer></script>
  </head>
  <body>
    <a href="#main">Skip to content</a>
    <header>…<nav aria-label="Main">…</nav></header>
    <main id="main" tabindex="-1"><h1>…</h1></main>
    <footer>…</footer>
  </body>
</html>
```

## Доступність за десять кроків

1. `lang` на `<html>`.
2. Один `h1`, рівні не пропущено.
3. Орієнтири; кілька `nav` мають назви.
4. `alt` у кожної картинки.
5. Підпис у кожного поля.
6. Посилання ведуть, кнопки роблять.
7. Усе працює з клавіатури, фокус видно.
8. Контраст тексту щонайменше 4,5 : 1.
9. Помилки й повідомлення чути (`role="alert"`, `role="status"`).
10. Масштабування не заборонено.

## Швидкість

Розміри на картинках і фреймах; головна картинка: `fetchpriority="high"`; усе нижче: `loading="lazy"`; скрипти: `defer`; шрифти: `preload` + `crossorigin`.

## Безпека

Дані виводяться як текст; `href` перевіряється; чужі скрипти мають `integrity`; фрейми — `sandbox`; форми — токен; є CSP.
