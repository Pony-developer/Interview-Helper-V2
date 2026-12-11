Bootstrap — це набір готових компонентів: кнопки, меню, форми, вікна. На ньому побудовано сайти Power Pages, тож розробник Dynamics рано чи пізно з ним зустрінеться.

## Сітка з 12 колонок

```html
<div class="container">
  <div class="row">
    <div class="col-12 col-md-6 col-lg-4">…</div>
    <div class="col-12 col-md-6 col-lg-8">…</div>
  </div>
</div>
```

Ряд — це 12 частин. `col-md-6` означає «половина ряду від 768px». На телефоні це `col-12`, уся ширина. Рівнів завжди три: container → row → col.

| | Bootstrap 5 | Bootstrap 3 (старі портали) |
| --- | --- | --- |
| телефон | `col-` | `col-xs-` |
| від 576 | `col-sm-` | |
| від 768 | `col-md-` | `col-sm-` |
| від 992 | `col-lg-` | `col-md-` |
| від 1200 | `col-xl-` | `col-lg-` |

## Компоненти й утиліти

```html
<a class="btn btn-primary">Send</a>
<div class="alert alert-warning">Check the form</div>
<span class="badge text-bg-success">Active</span>
<div class="d-flex justify-content-between align-items-center gap-3 p-3 mb-4">…</div>
```

Відступи від 0 до 5: `p-3` — це 16px, `mb-4` — 24px. `ms`/`me` — ліворуч і праворуч («start», «end»).

## Як змінити вигляд

Bootstrap 5 побудовано на змінних. Міняйте їх, а не воюйте із селекторами:

```css
:root { --bs-body-font-family: "Segoe UI", sans-serif; }

.btn-primary {
  --bs-btn-bg: #742774;
  --bs-btn-border-color: #742774;
  --bs-btn-hover-bg: #5a1e5a;
}
```

Так перефарбуються й стани наведення та вимкнення, без жодного `!important`.

Власні шаблони Power Pages додають класи на зразок `.entity-grid`, `.crmEntityFormView` і `.cell`. Оформлюйте їх обережно й лише в межах своєї сторінки: вони є на всьому сайті.

## Tailwind чи Bootstrap?

Bootstrap швидко дає **готовий вигляд**. Tailwind дає **цеглинки** для власного.
