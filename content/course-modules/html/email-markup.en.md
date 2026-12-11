Outlook for Windows drew emails with the Word engine for almost twenty years, and many companies still have it. Gmail cuts out `<style>` when it doesn't like something in it. So emails are made the old way: **tables and inline styles**.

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

## Rules

- `role="presentation"`: the table is only for layout, and a screen reader doesn't announce rows and columns.
- The width is 600px, centered by `align="center"`.
- Margins are `padding` on `td`; `margin` and `flex` don't work in Outlook.
- Styles are in `style="…"`.
- Pictures have absolute addresses, `width` as an attribute, `alt` (pictures are often off), `display: block`.
- Forms, scripts, video, `<iframe>` don't work.

## The preheader

A hidden text at the beginning: it's shown in the list of letters after the subject.

## A button

The whole cell is colored, and the link inside is a block:

```html
<td bgcolor="#0b5a43" style="border-radius: 6px">
  <a href="https://…" style="display: block; padding: 12px 24px; color: #ffffff">Track</a>
</td>
```

Dynamics 365 sends emails by such templates, too, so the knowledge will come in handy.
