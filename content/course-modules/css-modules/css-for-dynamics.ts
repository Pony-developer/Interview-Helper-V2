import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const cssForDynamicsModule: ModuleDef = {
  slug: "css-for-dynamics",
  title: L("CSS in Dynamics 365", "CSS у Dynamics 365"),
  slides: [
    lecture("dynamics-css-where", L("Where CSS lives in Dynamics 365", "Де в Dynamics 365 живе CSS")),
    lecture("pcf-powerpages-css", L("PCF controls and Power Pages", "PCF-контроли й Power Pages")),
    cssPractice({
      slug: "webresource-panel",
      title: L("Practice: A web resource panel", "Практика: Панель-веб-ресурс"),
      html: `<div class="panel">
  <h2>Contoso Ltd</h2>
  <div class="kpis">
    <div class="kpi"><b>12</b><span>Open cases</span></div>
    <div class="kpi"><b>₴ 480 000</b><span>Revenue</span></div>
    <div class="kpi"><b>3</b><span>Contracts</span></div>
    <div class="kpi"><b>94%</b><span>Satisfaction</span></div>
  </div>
</div>
`,
      starter: `.kpi { background: white; border: 1px solid #d1d1d1; padding: 12px; }
`,
      solution: `body {
  margin: 0;
  font-family: "Segoe UI", sans-serif;
  font-size: 14px;
  background: #f5f5f5;
}
.panel { padding: 16px; }
.panel h2 { margin: 0 0 16px; font-size: 20px; font-weight: 600; }
.kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}
.kpi { background: white; border: 1px solid #d1d1d1; padding: 12px; border-radius: 4px; }
.kpi b { display: block; font-size: 20px; }
`,
      checks: [
        check("body", L("No page margin; Segoe UI, 14px, on `#f5f5f5`", "Без відступу сторінки; Segoe UI, 14px, на `#f5f5f5`"), "body { margin-top: 0; margin-left: 0; font-family: ~^\"?Segoe UI; font-size: 14px; background-color: #f5f5f5 }"),
        check("wide", L("800px: four tiles in a row, 12px apart", "800px: чотири плитки в ряд, проміжок 12px"), "cols(.kpi) = 4", "left(.kpi:nth-child(2)) - right(.kpi:nth-child(1)) = 12"),
        check("narrow", L("280px: one column, no sideways scrolling", "280px: один стовпець, без прокрутки вбік"), "@280 cols(.kpi) = 1", "@280 sw(html) <= 280"),
        check("middle", L("400px: two columns", "400px: два стовпці"), "@400 cols(.kpi) = 2"),
        check("value", L("The number is 20px and above its caption", "Число 20px і стоїть над підписом"), ".kpi b { font-size: 20px }", "bottom(.kpi b) <= top(.kpi span)"),
        check("nomedia", L("Without media queries", "Без медіазапитів"), "css !/@media/"),
      ],
    }),
    cssPractice({
      slug: "pcf-scope",
      title: L("Practice: Keep PCF styles at home", "Практика: Стилі PCF — лише вдома"),
      html: `<form class="dynamics-form">
  <label>Account name</label> <input value="Contoso">
  <button type="button" class="save">Save</button>
</form>
<div class="Contoso.Rating">
  <label>Rating</label>
  <button type="button" class="star">★</button><button type="button" class="star">★</button><button type="button" class="star" disabled>★</button>
</div>
`,
      starter: `label { color: rebeccapurple; font-weight: bold; }
button { background: none; border: 0; font-size: 24px; color: darkorange; }
button:disabled { color: silver; }
`,
      solution: `.Contoso\\.Rating label { color: rebeccapurple; font-weight: bold; }
.Contoso\\.Rating button { background: none; border: 0; font-size: 24px; color: darkorange; }
.Contoso\\.Rating button:disabled { color: silver; }
`,
      checks: [
        check("inside", L("The control looks as intended", "Контрол має задуманий вигляд"), "div label { color: rebeccapurple; font-weight: 700 }", ".star:not([disabled]) { color: darkorange; font-size: 24px; border-top-width: 0 }", ".star[disabled] { color: silver }"),
        check("outside", L("The form isn't affected", "Форму не зачеплено"), ".dynamics-form label { color: !rebeccapurple; font-weight: 400 }", ".save { font-size: !24px; color: !darkorange }"),
        check("escape", L("The dot in the class name is escaped", "Крапку в імені класу екрановано"), "css /\\.Contoso\\\\\\.Rating/"),
        check("clean", L("No `!important`", "Без `!important`"), "css !/!important/"),
      ],
    }),
    cssPractice({
      slug: "portal-cards",
      title: L("Practice: Cards on Power Pages", "Практика: Картки на Power Pages"),
      html: `<div class="row">
  <div class="col"><div class="card"><h5>Submit a case</h5><p>Tell us about the problem.</p><a class="btn btn-primary" href="#">Open</a></div></div>
  <div class="col"><div class="card"><h5>Knowledge base</h5><p>Articles, instructions and answers to the most frequent questions of our customers, in three languages.</p><a class="btn btn-primary" href="#">Open</a></div></div>
</div>
`,
      starter: `/* bootstrap: don't change */
.row { display: flex; gap: 24px; }
.col { flex: 1 0 0; }
.card { display: flex; flex-direction: column; border: 1px solid #dee2e6; border-radius: 6px; padding: 16px; box-sizing: border-box; }
.btn { display: inline-block; padding: 6px 12px; text-decoration: none; text-align: center; }
.btn-primary { background-color: #0d6efd; color: white; }

/* your styles */
`,
      solution: `/* bootstrap: don't change */
.row { display: flex; gap: 24px; }
.col { flex: 1 0 0; }
.card { display: flex; flex-direction: column; border: 1px solid #dee2e6; border-radius: 6px; padding: 16px; box-sizing: border-box; }
.btn { display: inline-block; padding: 6px 12px; text-decoration: none; text-align: center; }
.btn-primary { background-color: #0d6efd; color: white; }

/* your styles */
.btn-primary { background-color: #742774; }
.btn-primary:hover { background-color: #5a1e5a; }
.card { height: 100%; }
.card .btn { margin-top: auto; align-self: flex-start; }
`,
      checks: [
        check("brand", L("Buttons are `#742774`, on hover `#5a1e5a`", "Кнопки `#742774`, під час наведення `#5a1e5a`"), ".btn-primary { background-color: #742774; color: white }", ".btn-primary:hover { background-color: #5a1e5a }"),
        check("equal", L("The cards are equally tall", "Картки однаково високі"), "height(.col:nth-child(1) .card) = height(.col:nth-child(2) .card)"),
        check("bottom", L("The buttons are at the bottom, on one level", "Кнопки внизу, на одному рівні"), "rows(.btn) = 1", "bottom(.card) - bottom(.btn) = 17"),
        check("left", L("The buttons aren't stretched over the whole card", "Кнопки не розтягнуті на всю картку"), "width(.btn) < 120"),
        check("clean", L("No `!important`", "Без `!important`"), "css !/!important/"),
      ],
    }),
    quiz("dynamics-css-quiz", L("Quiz: CSS in Dynamics 365", "Квіз: CSS у Dynamics 365"), [
      q(
        "form",
        L("A customer wants a field on a model-driven form to have a yellow background. What do you do?", "Замовник хоче жовте тло поля на формі model-driven. Що робите?"),
        [
          L("Add a `<style>` through `parent.document`", "Додам `<style>` через `parent.document`"),
          L("Suggest a supported way, such as a PCF control", "Пропоную підтримуваний спосіб, наприклад PCF-контрол"),
          L("Change the system's CSS files", "Зміню системні файли CSS"),
          L("Find the class in DevTools and add CSS from a form script", "Знайду клас у DevTools і додам CSS зі скрипту форми"),
        ],
        "b",
      ),
      q(
        "pcf",
        L("Why is `input { border: 0 }` dangerous in a PCF control?", "Чим небезпечний `input { border: 0 }` у PCF-контролі?"),
        [
          L("It affects all fields on the form", "Він зачепить усі поля форми"),
          L("It will be removed by the build", "Його видалить збирання"),
          L("PCF doesn't support CSS", "PCF не підтримує CSS"),
          L("It works only in React", "Працює лише в React"),
        ],
        "a",
      ),
      q(
        "iframe",
        L("Will an HTML web resource's CSS affect the form?", "Чи вплине на форму CSS з HTML веб-ресурсу?"),
        [
          L("Yes, always", "Так, завжди"),
          L("Only the colors", "Лише кольори"),
          L("No, it's in an iframe", "Ні, він в iframe"),
          L("Only with `!important`", "Лише з `!important`"),
        ],
        "c",
      ),
      q(
        "dot",
        L("How do you write a selector for the class `Contoso.Rating`?", "Як записати селектор для класу `Contoso.Rating`?"),
        [
          L("`.Contoso.Rating`", "`.Contoso.Rating`"),
          L("`#Contoso.Rating`", "`#Contoso.Rating`"),
          L("`.Contoso\\.Rating`", "`.Contoso\\.Rating`"),
          L("`.Contoso-Rating`", "`.Contoso-Rating`"),
        ],
        "c",
      ),
      q(
        "width",
        L("How does a PCF control find out how much room it has?", "Як PCF-контрол дізнається, скільки місця має?"),
        [
          L("`window.innerWidth`", "`window.innerWidth`"),
          L("`context.mode.allocatedWidth`", "`context.mode.allocatedWidth`"),
          L("`@media (width)`", "`@media (width)`"),
          L("Container queries", "Контейнерні запити"),
        ],
        ["b", "d"],
      ),
      q(
        "pages",
        L("What CSS framework is Power Pages built on?", "На якому CSS-фреймворку побудовано Power Pages?"),
        [
          L("Bootstrap", "Bootstrap"),
          L("Foundation", "Foundation"),
          L("Tailwind", "Tailwind"),
          L("Bulma", "Bulma"),
        ],
        "a",
      ),
    ]),
  ],
};
