Серйозний захист налаштовують на сервері, але HTML допомагає.

## CSP

*Content Security Policy* — список, звідки можна брати скрипти, стилі й картинки. Навіть якщо XSS проскочив, браузер не виконає чужий скрипт:

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self'; img-src 'self' https:">
```

HTTP-заголовок кращий (`frame-ancestors` і звіти в `meta` не діють). З такою політикою не працюють і `onclick="…"` та вбудовані `<script>`: обробники переїжджають у файли.

## Файли з чужого сервера

```html
<script src="https://cdn.example.com/lib.js"
        integrity="sha384-oqVuAfXRKap7fdgcCY5uyk…"
        crossorigin="anonymous"></script>
```

`integrity` (SRI) — відбиток файлу. Якщо файл на CDN підмінять, браузер його не виконає.

## Посилання та фрейми

| Атрибут | Від чого захищає |
| --- | --- |
| `rel="noopener"` | від керування вашою вкладкою з нової |
| `referrerpolicy="no-referrer"` | від витоку адреси вашої сторінки |
| `<iframe sandbox>` | від скриптів вбудованої сторінки |
| `<iframe allow="">` | від доступу до камери й геолокації |

## Форми та CSRF

Чужий сайт може надіслати POST на ваш із cookie вашого відвідувача. Тому форма має таємний токен:

```html
<form method="post">
  <input type="hidden" name="csrf" value="f3a9…">
```

Сервер порівнює його зі своїм. ASP.NET додає його сам. Плюс cookie з `SameSite`.

Паролі: лише HTTPS, лише POST, `autocomplete="current-password"`.
