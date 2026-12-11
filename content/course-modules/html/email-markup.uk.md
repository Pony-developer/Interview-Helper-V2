Outlook для Windows майже двадцять років малював листи рушієм Word, і в багатьох компаніях він досі є. Gmail вирізає `<style>`, якщо щось у ньому не сподобалося. Тож листи роблять по-старому: **таблиці та вбудовані стилі**.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your order</title>
  </head>
  <body style="margin: 0; background: #eeeeee">
    <div style="display: none">The tent is on its way</div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding: 24px">Hello!</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

## Правила

- `role="presentation"`: таблиця лише для розкладки, і читач не оголошує рядків та колонок.
- Ширина — 600px, по центру через `align="center"`.
- Відступи — `padding` на `td`; `margin` і `flex` в Outlook не працюють.
- Стилі — у `style="…"`.
- Картинки мають абсолютні адреси, `width` атрибутом, `alt` (картинки часто вимкнено), `display: block`.
- Форми, скрипти, відео, `<iframe>` не працюють.

## Прехедер

Схований текст на початку: його видно у списку листів після теми.

## Кнопка

Зафарбована вся клітинка, а посилання в ній — блокове:

```html
<td bgcolor="#0b5a43" style="border-radius: 6px">
  <a href="https://…" style="display: block; padding: 12px 24px; color: #ffffff">Track</a>
</td>
```

За такими шаблонами надсилає листи й Dynamics 365, тож знання стануть у пригоді.
