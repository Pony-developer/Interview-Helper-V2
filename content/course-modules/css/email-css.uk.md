Dynamics надсилає багато листів: підтвердження, рахунки, розсилки з Customer Insights – Journeys. Лист — теж HTML, але відкривають його десятки поштових програм, і багато з них розуміє CSS двадцятирічної давнини.

## На що можна розраховувати

| Працює майже всюди | Часто не працює |
| --- | --- |
| таблиці | Flexbox і Grid |
| вбудований `style="…"` | `<link rel="stylesheet">` |
| `padding` у `td` | `margin` і `padding` у `div` (Outlook) |
| `background-color`, `color` | фонові зображення (Outlook) |
| безпечні шрифти (Arial, Georgia) | `@font-face` |
| `width` як атрибут | `max-width` (класичний Outlook) |
| | `position`, JavaScript, форми, відео |

Класичний Outlook для Windows малює листи рушієм **Word**, і через це більшість клопоту. Новий Outlook браузерний і значно кращий, але поки що треба зважати на обидва.

## Каркас

```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
  <tr>
    <td align="center" style="background-color: #f5f5f5; padding: 24px;">
      <table role="presentation" width="600" style="width: 100%; max-width: 600px; background-color: #ffffff;">
        <tr>
          <td style="padding: 32px; font-family: Arial, sans-serif; font-size: 16px; line-height: 24px; color: #222222;">
            Hello, {{contact.firstname}}!
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

Зовнішня таблиця для тла, внутрішня на 600px для вмісту. `role="presentation"` каже екранному читачеві, що це розкладка, а не дані.

## Кнопка

Посиланням має бути вся кольорова ділянка, тож padding — на посиланні, а колір — на клітинці:

```html
<td style="background-color: #0b5a43; border-radius: 6px;">
  <a href="#" style="display: inline-block; padding: 14px 28px; color: #ffffff; text-decoration: none;">Confirm</a>
</td>
```

## Поради

- Кладіть стилі в атрибути `style`; за вас це зробить Juice або MJML.
- Картинки часто блокуються: кожній дайте `alt` і не ховайте головний текст у картинку.
- Тримайте HTML до приблизно 100 КБ, інакше Gmail його обріже.
- Темна тема може сама інвертувати кольори: перевіряйте й уникайте прозорих логотипів із чорним текстом.
- Перевіряйте у справжніх програмах або в Litmus чи Email on Acid.
