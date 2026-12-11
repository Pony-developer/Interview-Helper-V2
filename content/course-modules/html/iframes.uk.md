`<iframe>` — вікно до іншої сторінки: карти, відео, платіжної форми.

```html
<iframe
  src="https://www.youtube-nocookie.com/embed/abc"
  title="The launch of Artemis II"
  width="560" height="315"
  loading="lazy"
  allow="fullscreen"
  sandbox="allow-scripts allow-same-origin"
></iframe>
```

- `title` обов'язковий: інакше читач оголосить «фрейм» і прочитає адресу.
- `loading="lazy"`: фрейм — це ціла сторінка зі своїми стилями й скриптами, тож не завантажуйте її завчасно.
- `allow` — список дозволів: `camera`, `geolocation`, `fullscreen`.
- `srcdoc="<p>Hi</p>"` — HTML просто в атрибуті замість адреси.

## sandbox: фрейм під замком

Порожній `sandbox` забороняє все: скрипти, форми, нові вікна. Дозволи додають по одному:

| Слово | Дозволяє |
| --- | --- |
| `allow-scripts` | скрипти |
| `allow-forms` | надсилання форм |
| `allow-popups` | нові вікна |
| `allow-same-origin` | доступ до власних cookie та сховища |

Якщо сторінка у фреймі **ваша**, то `allow-scripts` разом з `allow-same-origin` — те саме, що без пісочниці: сторінка може зняти атрибут.

## Фрейм не відкривається

Багато сайтів забороняють показ у фреймах заголовками `X-Frame-Options` або `Content-Security-Policy: frame-ancestors`. Це захист від *clickjacking* — невидимого фрейму поверх фальшивої кнопки. З HTML цього не обійти.
