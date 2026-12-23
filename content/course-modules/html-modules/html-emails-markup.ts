import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlEmailsMarkupModule: ModuleDef = {
  slug: "html-emails-markup",
  title: L("HTML emails", "HTML-листи"),
  slides: [
    lecture("email-markup", L("An email isn't a page", "Лист — не сторінка")),
    htmlPractice({
      slug: "email-skeleton",
      title: L("Practice: The frame of an email", "Практика: Каркас листа"),
      starter: `<body style="margin: 0">

</body>
`,
      solution: `<body style="margin: 0">
  <div style="display: none">Arrives on Friday</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="padding: 24px">Your order is on its way</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
`,
      checks: [
        check("1", L("The outer table takes the full width", "Зовнішня таблиця — на всю ширину"), "body > table[width=\"100%\"]"),
        check("2", L("The inner one is 600 wide, centered", "Внутрішня — 600, по центру"), "td[align=center] > table[width=\"600\"]"),
        check("3", L("Both are only for layout", "Обидві лише для розкладки"), "table => [role=presentation]", "2 table"),
        check("4", L("The text is in a cell with a padding", "Текст у клітинці з padding"), "table table td[style*=\"padding: 24px\"], table table td[style*=\"padding:24px\"] ~ /your order is on its way/i"),
        check("5", L("A hidden preheader at the beginning", "Схований прехедер на початку"), "body > :first-child[style*=display] ~ /^arrives on friday$/i"),
      ],
    }),
    htmlPractice({
      slug: "email-button",
      title: L("Practice: A button and a logo", "Практика: Кнопка й логотип"),
      starter: `<table role="presentation" width="600">
  <tr>
    <td></td>
  </tr>
  <tr>
    <td></td>
  </tr>
</table>
`,
      solution: `<table role="presentation" width="600">
  <tr>
    <td><img src="https://spaceclub.ua/logo.png" width="120" alt="Space Club" style="display: block"></td>
  </tr>
  <tr>
    <td bgcolor="#0b5a43"><a href="https://spaceclub.ua/track" style="display: block; padding: 12px 24px; color: #ffffff">Track the order</a></td>
  </tr>
</table>
`,
      checks: [
        check("1", L("The logo: absolute address, width, alternative text", "Логотип: абсолютна адреса, ширина, текст"), "tr:first-child img[src=\"https://spaceclub.ua/logo.png\"][width=\"120\"][alt=\"Space Club\" i]"),
        check("2", L("The logo is a block", "Логотип блоковий"), "img[style*=block]"),
        check("3", L("The button's cell is colored with an attribute", "Клітинку кнопки зафарбовано атрибутом"), "td[bgcolor=\"#0b5a43\" i] > a[href=\"https://spaceclub.ua/track\"] ~ /^track the order$/i"),
        check("4", L("The link is a white block with a padding", "Посилання — білий блок із padding"), "td > a[style*=block][style*=padding]:is([style*=\"#fff\" i], [style*=white])"),
      ],
    }),
    quiz("emails-quiz", L("Quiz: HTML emails", "Квіз: HTML-листи"), [
      q(
        "1",
        L("Why are emails made with tables?", "Чому листи роблять таблицями?"),
        [
          L("The standard demands it", "Цього вимагає стандарт"),
          L("It's more accessible", "Так доступніше"),
          L("Old Outlook needs them", "Старий Outlook не знає Flexbox"),
          L("Tables load faster", "Таблиці завантажуються швидше"),
        ],
        "c",
        L("Old Outlook doesn't understand Flexbox and Grid", "Старий Outlook не розуміє Flexbox і Grid"),
      ),
      q(
        "2",
        L("What's `role=\"presentation\"` for?", "Для чого `role=\"presentation\"`?"),
        [
          L("For slides", "Для слайдів"),
          L("So that the table is beautiful", "Щоб таблиця була гарна"),
          L("For printing", "Для друку"),
          L("To hide the table's semantics", "Щоб сховати семантику"),
        ],
        "d",
        L("So that a screen reader doesn't announce the layout table as data", "Щоб читач не оголошував таблицю-розкладку як дані"),
      ),
      q(
        "3",
        L("Where do the styles of a reliable email live?", "Де живуть стилі надійного листа?"),
        [
          L("Styles are forbidden", "Стилі заборонено"),
          L("In `style` attributes", "В атрибутах `style`"),
          L("In a CSS file", "У файлі CSS"),
          L("In JavaScript", "У JavaScript"),
        ],
        "b",
      ),
      q(
        "4",
        L("What is a preheader?", "Що таке прехедер?"),
        [
          L("Text after the subject", "Текст після теми"),
          L("The header of the table", "Шапка таблиці"),
          L("An HTTP header", "HTTP-заголовок"),
          L("The sender's name", "Ім'я відправника"),
        ],
        "a",
        L("The text after the subject in the list of letters", "Текст після теми у списку листів"),
      ),
    ]),
  ],
};
