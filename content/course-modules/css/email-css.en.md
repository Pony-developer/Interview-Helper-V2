Dynamics sends a lot of email: confirmations, invoices, newsletters from Customer Insights – Journeys. An email is HTML too, but it's opened by dozens of mail programs, and many of them understand CSS from twenty years ago.

## What you can count on

| Works almost everywhere | Often doesn't work |
| --- | --- |
| tables | Flexbox and Grid |
| inline `style="…"` | `<link rel="stylesheet">` |
| `padding` on a `td` | `margin` and `padding` on a `div` (Outlook) |
| `background-color`, `color` | background images (Outlook) |
| web-safe fonts (Arial, Georgia) | `@font-face` |
| `width` as an attribute | `max-width` (classic Outlook) |
| | `position`, JavaScript, forms, video |

Classic Outlook for Windows draws emails with **Word's** engine, and this is the reason for most of the pain. The new Outlook is browser-based and much better, but for now you have to think of both.

## A skeleton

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

An outer table for the background, an inner one of 600px for the content. `role="presentation"` tells a screen reader that it's a layout, not data.

## A button

The whole colored area must be a link, so padding goes on the link and the color on the cell:

```html
<td style="background-color: #0b5a43; border-radius: 6px;">
  <a href="#" style="display: inline-block; padding: 14px 28px; color: #ffffff; text-decoration: none;">Confirm</a>
</td>
```

## Tips

- Put the styles into `style` attributes; a tool such as Juice or MJML does it for you.
- Pictures are often blocked: give every one an `alt`, and don't put the main text into a picture.
- Keep the HTML under about 100 KB, or Gmail cuts it off.
- A dark theme may invert colors by itself: test it, and don't use transparent logos with black text.
- Test in real programs, or in Litmus or Email on Acid.
