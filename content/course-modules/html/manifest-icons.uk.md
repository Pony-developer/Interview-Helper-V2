Сайт можна встановити на телефон чи комп'ютер як застосунок (*PWA*, progressive web app). Від HTML потрібно кілька рядків у head:

```html
<link rel="manifest" href="/app.webmanifest">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#0b5a43">
```

Маніфест — файл JSON:

```json
{
  "name": "Space Club",
  "short_name": "Space",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#0b5a43",
  "background_color": "#ffffff",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

`display: standalone` — вікно без адресного рядка. Щоб працювало офлайн, потрібен ще *service worker*: це вже JavaScript.

## Стрічки та інші зв'язки

| `rel` | Що це |
| --- | --- |
| `alternate` + `type="application/rss+xml"` | стрічка новин: читалки знайдуть її самі |
| `search` | ваш пошук у рядку браузера |
| `license`, `author`, `help` | ліцензія, автор, довідка |
| `me` | «цей профіль теж мій»: це перевіряє Mastodon |
| `next`, `prev` | сусідні сторінки серії |
| `canonical` | головна адреса |

## Оновлення та перехід

`<meta http-equiv="refresh" content="5; url=/new">` за 5 секунд перейде на іншу сторінку. Краще не треба: ламається «Назад», а хто читає повільно, не встигає. Правильно — статус 301 із сервера.
