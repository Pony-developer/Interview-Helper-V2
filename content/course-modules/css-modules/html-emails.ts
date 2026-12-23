import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const htmlEmailsModule: ModuleDef = {
  slug: "html-emails",
  title: L("HTML emails", "HTML-листи"),
  slides: [
    lecture("email-css", L("Why emails are another world", "Чому листи — інший світ")),
    cssPractice({
      slug: "email-template",
      title: L("Practice: An email template", "Практика: Шаблон листа"),
      html: `<table class="outer" role="presentation" cellspacing="0" cellpadding="0"><tr><td class="bg">
  <table class="inner" role="presentation" cellspacing="0" cellpadding="0" align="center">
    <tr><td class="head">Contoso</td></tr>
    <tr><td class="text">Hello, Olena! Your order 1042 has been confirmed.</td></tr>
    <tr><td class="cta"><table role="presentation" cellspacing="0" cellpadding="0" align="center"><tr><td class="btn"><a href="#">Track the order</a></td></tr></table></td></tr>
  </table>
</td></tr></table>
`,
      starter: `body { margin: 0; }
`,
      solution: `body { margin: 0; }
.outer { width: 100%; }
.bg { background-color: #f5f5f5; padding: 24px; }
.inner { width: 100%; max-width: 600px; background-color: white; margin: 0 auto; }
.head { background-color: #0b5a43; color: white; padding: 24px; font-family: Arial, sans-serif; font-size: 24px; text-align: center; }
.text { padding: 32px; font-family: Arial, sans-serif; font-size: 16px; line-height: 24px; color: #222222; }
.cta { padding: 0 32px 32px; }
.btn { background-color: #0b5a43; border-radius: 6px; }
.btn a { display: inline-block; padding: 14px 28px; color: white; text-decoration: none; font-family: Arial, sans-serif; }
`,
      checks: [
        check("outer", L("The background is `#f5f5f5` over the whole width", "Тло `#f5f5f5` на всю ширину"), "width(.outer) = vw", ".bg { background-color: #f5f5f5 }"),
        check("inner", L("The letter is white, 600px wide and centered", "Лист білий, 600px завширшки, по центру"), ".inner { background-color: white }", "width(.inner) = 600", "cx(.inner) * 2 = vw"),
        check("phone", L("On a 400px phone it fits", "На телефоні 400px вміщається"), "@400 sw(html) <= 400"),
        check("text", L("Text: Arial, 16px/24px, `#222222`, 32px padding on the cell", "Текст: Arial, 16px/24px, `#222222`, padding клітинки 32px"), ".text { font-family: ~Arial; font-size: 16px; line-height: 24px; color: #222222; padding-top: 32px; padding-left: 32px }"),
        check("head", L("The header: white on `#0b5a43`, centered", "Шапка: біле на `#0b5a43`, по центру"), ".head { background-color: #0b5a43; color: white; text-align: center }"),
        check("button", L("The button: the color is on the cell, the padding is on the link", "Кнопка: колір на клітинці, padding на посиланні"), ".btn { background-color: #0b5a43 }", ".btn a { padding-top: 14px; padding-left: 28px; color: white; text-decoration-line: none; display: inline-block }"),
        check("old", L("No flex, grid or `position`", "Без flex, grid і `position`"), "css !/flex|grid|position\\s*:/"),
      ],
    }),
    quiz("email-quiz", L("Quiz: HTML emails", "Квіз: HTML-листи"), [
      q(
        "layout",
        L("What do you lay an email out with?", "Чим розкладають лист?"),
        [
          L("Tables", "Таблицями"),
          L("Flexbox", "Flexbox"),
          L("Grid", "Grid"),
          L("`position: absolute`", "`position: absolute`"),
        ],
        "a",
      ),
      q(
        "why",
        L("Why is classic Outlook so difficult?", "Чому з класичним Outlook так складно?"),
        [
          L("It draws HTML with Word's engine", "Він малює HTML рушієм Word"),
          L("It converts emails to PDF", "Перетворює листи на PDF"),
          L("It blocks all CSS", "Він блокує весь CSS"),
          L("It shows only text", "Показує лише текст"),
        ],
        "a",
      ),
      q(
        "where",
        L("Where is it safest to keep styles in an email?", "Де в листі найбезпечніше тримати стилі?"),
        [
          L("In `style` attributes", "В атрибутах `style`"),
          L("In JavaScript", "У JavaScript"),
          L("In a separate CSS file", "В окремому файлі CSS"),
          L("In `@import`", "В `@import`"),
        ],
        "a",
      ),
      q(
        "img",
        L("The main offer is in a picture. What's the risk?", "Головна пропозиція — у картинці. Який ризик?"),
        [
          L("Pictures may be turned off", "Картинок може не бути"),
          L("The picture will be printed", "Картинка надрукується"),
          L("The letter won't be sent", "Лист не надішлеться"),
          L("None", "Жодного"),
        ],
        "a",
        L("The program may not show pictures, and the reader won't see it", "Програма може не показати картинок, і читач її не побачить"),
      ),
    ]),
  ],
};
