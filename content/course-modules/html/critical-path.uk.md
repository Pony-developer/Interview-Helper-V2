Щоб намалювати перший піксель, браузеру потрібні HTML і **весь CSS** із `head`. Звичайний скрипт зупиняє все.

```text
HTML ──┬─ <link stylesheet>  → малювання чекає
       ├─ <script src>       → читання й малювання чекають
       ├─ <script defer>     → ніхто не чекає
       └─ <img>              → ніхто не чекає
```

## Три числа, які міряє Google

| Метрика | Що означає | Добре | Що допоможе в HTML |
| --- | --- | --- | --- |
| **LCP** | коли з'явився найбільший елемент | < 2,5 с | `fetchpriority="high"` на головній картинці, без `lazy` |
| **CLS** | наскільки сторінка стрибала | < 0,1 | `width` і `height` на картинках і фреймах |
| **INP** | як швидко реагує | < 200 мс | менше JavaScript |

## Підказки браузеру

```html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="/js/app.js">
<link rel="prefetch" href="/checkout">
<link rel="dns-prefetch" href="https://stats.example.com">
```

| `rel` | Каже |
| --- | --- |
| `preconnect` | скоро знадобиться цей сервер: з'єднайся |
| `preload` | цей файл потрібен **зараз**: завантажуй |
| `prefetch` | знадобиться **наступній** сторінці: коли буде час |
| `modulepreload` | те саме, що preload, для модуля |

`preload` вимагає `as`; для шрифтів завжди потрібен `crossorigin`, навіть зі свого сервера. Не передзавантажуйте все: якщо термінове все, то нічого.

Стилі лише для друку під'єднуйте з `media="print"`: вони не затримують малювання.
