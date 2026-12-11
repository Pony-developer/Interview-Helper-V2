import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture } from "./shared";

export const componentsGymModule: ModuleDef = {
  slug: "components-gym",
  title: L("Gym 1: interface components", "Тренажер 1: компоненти інтерфейсу"),
  slides: [
    lecture("components-plan", L("How to build a component", "Як збирати компонент")),
    cssPractice({
      slug: "gym-breadcrumbs",
      title: L("Practice: Breadcrumbs", "Практика: «Хлібні крихти»"),
      html: `<ol class="crumbs"><li><a href="#">Home</a></li><li><a href="#">Catalog</a></li><li>Tents</li></ol>
`,
      solution: `.crumbs {
  display: flex;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.crumbs li + li::before {
  content: "/";
  margin-right: 8px;
  color: gray;
}
.crumbs li:last-child { font-weight: bold; }
`,
      checks: [
        check("row", L("One row, no numbers, no padding on the left", "Один ряд, без номерів і відступу ліворуч"), "rows(.crumbs li) = 1", ".crumbs { padding-left: 0; list-style-type: none }"),
        check("slash", L("`/` in `gray` before the second and third items", "`/` кольору `gray` перед другим і третім пунктами"), ".crumbs li:nth-child(2)::before { content: \"/\"; color: gray }", ".crumbs li:nth-child(3)::before { content: \"/\" }"),
        check("first", L("Nothing before the first one", "Перед першим нічого"), ".crumbs li:first-child::before { content: none }"),
        check("last", L("The last one is bold", "Останній жирний"), ".crumbs li:last-child { font-weight: 700 }"),
      ],
    }),
    cssPractice({
      slug: "gym-pagination",
      title: L("Practice: Page numbers", "Практика: Номери сторінок"),
      html: `<nav class="pages"><a href="#">1</a><a href="#" aria-current="page">2</a><a href="#">3</a><a href="#">4</a></nav>
`,
      solution: `.pages { display: flex; justify-content: center; gap: 4px; }
.pages a {
  box-sizing: border-box;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 1px solid silver;
  border-radius: 8px;
  color: black;
  text-decoration: none;
}
.pages a:hover { background: lavender; }
.pages [aria-current] { background: teal; border-color: teal; color: white; }
`,
      checks: [
        check("size", L("The buttons are 40×40px, 4px apart", "Кнопки 40×40px, проміжок 4px"), "width(.pages a) = 40", "height(.pages a) = 40", "left(.pages a:nth-child(2)) - right(.pages a:nth-child(1)) = 4"),
        check("center", L("The row is in the center", "Ряд по центру"), "left(.pages a:first-child) - left(.pages) = right(.pages) - right(.pages a:last-child)"),
        check("current", L("The current one (`aria-current`): white on `teal`", "Поточна (`aria-current`): біле на `teal`"), ".pages [aria-current] { background-color: teal; color: white }", ".pages a:first-child { background-color: !teal }"),
        check("hover", L("Others turn `lavender` on hover", "Інші під час наведення стають `lavender`"), ".pages a:first-child:hover { background-color: lavender }"),
      ],
    }),
    cssPractice({
      slug: "gym-chat",
      title: L("Practice: A chat", "Практика: Чат"),
      html: `<div class="chat">
  <p class="msg">Hi!</p>
  <p class="msg mine">Hello! How are you?</p>
  <p class="msg">I'm fine, thanks. I have been learning CSS all week, and today I have finally understood how Flexbox and Grid differ from each other. It was not so hard.</p>
  <p class="msg mine">Great!</p>
</div>
`,
      solution: `.chat { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.msg {
  margin: 0;
  max-width: 70%;
  box-sizing: border-box;
  padding: 10px 14px;
  border-radius: 16px;
  background: whitesmoke;
  border-bottom-left-radius: 4px;
}
.mine {
  align-self: flex-end;
  background: lightgreen;
  border-radius: 16px 16px 4px 16px;
}
`,
      checks: [
        check("sides", L("Others' on the left, yours on the right", "Чужі ліворуч, ваші праворуч"), "left(.msg:nth-child(1)) = left(.chat)", "right(.msg:nth-child(2)) = right(.chat)", "right(.msg:nth-child(4)) = right(.chat)"),
        check("size", L("Short bubbles are short; long ones at most 70%", "Короткі бульбашки короткі; довгі щонайбільше 70%"), "width(.msg:nth-child(1)) < 120", "width(.msg:nth-child(3)) <= width(.chat) * 0.7"),
        check("gap", L("8px between the messages", "Між повідомленнями 8px"), "top(.msg:nth-child(2)) - bottom(.msg:nth-child(1)) = 8"),
        check("tail", L("16px corners; the \"tail\" is 4px: bottom left for others, bottom right for yours", "Кути 16px; «хвостик» 4px: у чужих лівий нижній, у ваших правий нижній"), ".msg:nth-child(1) { border-top-left-radius: 16px; border-bottom-left-radius: 4px; border-bottom-right-radius: 16px }", ".mine { border-bottom-right-radius: 4px; border-bottom-left-radius: 16px }"),
        check("color", L("Yours are `lightgreen`", "Ваші `lightgreen`"), ".mine { background-color: lightgreen }"),
      ],
    }),
    cssPractice({
      slug: "gym-pricing",
      title: L("Practice: Pricing cards", "Практика: Картки з цінами"),
      html: `<div class="plans">
  <section class="plan"><h3>Basic</h3><b>0 ₴</b><button>Choose</button></section>
  <section class="plan best"><h3>Pro</h3><b>199 ₴</b><button>Choose</button></section>
  <section class="plan"><h3>Team</h3><b>499 ₴</b><button>Choose</button></section>
</div>
`,
      starter: `.plans { padding: 40px 0; }
`,
      solution: `.plans {
  padding: 40px 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.plan {
  position: relative;
  padding: 24px;
  border: 1px solid silver;
  border-radius: 16px;
  text-align: center;
  display: grid;
  gap: 12px;
}
.plan h3 { margin: 0; }
.plan b { font-size: 32px; }
.best { border: 3px solid gold; transform: scale(1.05); }
.best::before {
  content: "Popular";
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  background: gold;
  padding: 2px 12px;
  border-radius: 999px;
}
@media (max-width: 600px) {
  .plans { grid-template-columns: 1fr; }
  .best { transform: none; }
}
`,
      checks: [
        check("row", L("Three in a row, centered text, 16px corners", "Три в ряд, текст по центру, кути 16px"), "cols(.plan) = 3", ".plan { text-align: center; border-top-left-radius: 16px }"),
        check("price", L("The price is 32px and on its own line", "Ціна 32px і в окремому рядку"), ".plan b { font-size: 32px }", "top(.plan b) >= bottom(.plan h3)"),
        check("best", L("The best one has a 3px `gold` border and is 5% larger", "Найкращий має рамку 3px `gold` і на 5% більший"), ".best { border-top-width: 3px; border-top-color: gold }", "height(.best) > height(.plan:first-child) * 1.04"),
        check("ribbon", L("A `gold` ribbon \"Popular\" on its top edge", "Стрічка «Popular» кольору `gold` на верхньому краю"), ".best::before { content: \"Popular\"; position: absolute; background-color: gold }", ".plan:first-child::before { content: none }"),
        check("phone", L("Up to 600px: in a column", "До 600px: у стовпчик"), "@500 cols(.plan:not(.best)) = 1", "@500 rows(.plan) = 3"),
      ],
    }),
    cssPractice({
      slug: "gym-timeline",
      title: L("Practice: A timeline", "Практика: Стрічка подій"),
      html: `<ul class="timeline">
  <li><b>2024</b> First line of code</li>
  <li><b>2025</b> First project</li>
  <li><b>2026</b> First job</li>
</ul>
`,
      starter: `.timeline { list-style: none; margin: 0; }
`,
      solution: `.timeline {
  list-style: none;
  margin: 0;
  padding: 0 0 0 24px;
  border-left: 2px solid silver;
  margin-left: 8px;
}
.timeline li { position: relative; padding-bottom: 24px; }
.timeline li::before {
  content: "";
  position: absolute;
  left: -32px;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: teal;
}
`,
      checks: [
        check("dots", L("Each event has a 14px round `teal` dot", "У кожної події кругла крапка 14px `teal`"), ".timeline li { position: relative }", ".timeline li::before { position: absolute; width: 14px; height: 14px; background-color: teal; border-top-left-radius: ~50%|(7|8|9|\\d\\d)px }"),
        check("place", L("The dot is to the left of the text", "Крапка ліворуч від тексту"), ".timeline li::before { left: <0px }"),
        check("line", L("There's a vertical 2px line (a left border, or a pseudo-element)", "Є вертикальна лінія 2px (ліва рамка або псевдоелемент)"), "css /border(-inline-start|-left)?:\\s*2px|width:\\s*2px/"),
        check("space", L("24px between the events", "Між подіями 24px"), ".timeline li:first-child { padding-bottom: 24px }"),
      ],
    }),
    cssPractice({
      slug: "gym-rating",
      title: L("Practice: Star rating", "Практика: Рейтинг зірками"),
      html: `<div class="stars">
  <label><input type="radio" name="r">★</label>
  <label><input type="radio" name="r">★</label>
  <label class="chosen"><input type="radio" name="r" checked>★</label>
  <label><input type="radio" name="r">★</label>
  <label><input type="radio" name="r">★</label>
</div>
`,
      starter: `.stars { display: flex; font-size: 40px; }
.stars input { position: absolute; opacity: 0; }
label { color: silver; cursor: pointer; }
`,
      solution: `.stars { display: flex; font-size: 40px; }
.stars input { position: absolute; opacity: 0; }
label { color: silver; cursor: pointer; }
label:has(:checked),
label:has(~ label :checked) { color: darkorange; }
label:hover,
label:has(~ label:hover) { color: gold; }
label:has(:focus-visible) { outline: 2px solid teal; }
`,
      checks: [
        check("chosen", L("Stars 1–3 are `darkorange` (the third is chosen)", "Зірки 1–3 `darkorange` (обрано третю)"), "label:nth-child(1) { color: darkorange }", "label:nth-child(2) { color: darkorange }", "label:nth-child(3) { color: darkorange }"),
        check("rest", L("Stars 4–5 are `silver`", "Зірки 4–5 `silver`"), "label:nth-child(4) { color: silver }", "label:nth-child(5) { color: silver }"),
        check("hover", L("The star under the mouse is `gold`", "Зірка під мишею `gold`"), "label:nth-child(4):hover { color: gold }"),
        check("has", L("`:has()` is used with `~`", "Використано `:has()` із `~`"), "css /:has\\(\\s*~/"),
        check("focus", L("The star in keyboard focus has an outline", "Зірка у фокусі клавіатури має обведення"), "css /:focus-visible|:focus-within/"),
      ],
    }),
    cssPractice({
      slug: "gym-tabs",
      title: L("Practice: Tabs without JavaScript", "Практика: Вкладки без JavaScript"),
      html: `<div class="tabs">
  <input type="radio" name="t" id="t1"><label for="t1">Info</label>
  <input type="radio" name="t" id="t2" checked><label for="t2">Reviews</label>
  <input type="radio" name="t" id="t3"><label for="t3">Delivery</label>
  <div class="panel p1">All about the product</div>
  <div class="panel p2">Everybody loves it</div>
  <div class="panel p3">Two days by post</div>
</div>
`,
      solution: `.tabs { display: flex; flex-wrap: wrap; }
.tabs input { position: absolute; opacity: 0; }
.tabs label { padding: 12px 20px; cursor: pointer; border-bottom: 3px solid transparent; }
.tabs input:checked + label { border-bottom-color: teal; font-weight: bold; }
.tabs input:focus-visible + label { outline: 2px solid teal; }
.panel { display: none; width: 100%; padding: 20px; }
#t1:checked ~ .p1,
#t2:checked ~ .p2,
#t3:checked ~ .p3 { display: block; }
`,
      checks: [
        check("panel", L("Only the second panel is visible", "Видно лише другу панель"), ".p2 { display: !none }", ".p1 { display: none }", ".p3 { display: none }"),
        check("row", L("The tabs are in a row, the panel is below on the full width", "Вкладки в ряд, панель під ними на всю ширину"), "rows(.tabs label) = 1", "top(.p2) >= bottom(.tabs label)", "width(.p2) >= width(.tabs) - 2"),
        check("tab", L("The active tab has a 3px `teal` line below; the others don't", "В активної вкладки знизу лінія 3px `teal`; в інших немає"), "label[for=t2] { border-bottom-color: teal; border-bottom-width: 3px }", "label[for=t1] { border-bottom-color: !teal }"),
        check("radios", L("The radio buttons are invisible, but not `display: none`, so the keyboard works", "Перемикачів не видно, але не через `display: none`, щоб працювала клавіатура"), ".tabs input { display: !none; visibility: visible }", "css /\\binput\\b/", ".tabs input { opacity: 0 }"),
        check("all", L("All three pairs are described", "Описано всі три пари"), "css /t1:checked/", "css /t3:checked/"),
      ],
    }),
    cssPractice({
      slug: "gym-toast",
      title: L("Practice: A toast message", "Практика: Спливне повідомлення"),
      html: `<p>Page text</p>
<div class="toast"><span>File saved</span><button aria-label="Close">×</button></div>
`,
      solution: `.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  background: #222222;
  color: white;
  border-radius: 12px;
  animation: slide-in 300ms ease-out;
}
@keyframes slide-in {
  from { opacity: 0; transform: translateY(20px); }
}
@media (max-width: 480px) {
  .toast { left: 16px; right: 16px; bottom: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .toast { animation: none; }
}
`,
      checks: [
        check("corner", L("24px from the bottom right corner of the window", "За 24px від правого нижнього кута вікна"), ".toast { position: fixed }", "vw - right(.toast) = 24", "vh - bottom(.toast) = 24"),
        check("top", L("Above everything (`z-index` from 10)", "Понад усім (`z-index` від 10)"), ".toast { z-index: >=10 }"),
        check("look", L("White on `#222222`, 12px corners, text and button in a row", "Біле на `#222222`, кути 12px, текст і кнопка в ряд"), ".toast { background-color: #222222; color: white; border-top-left-radius: 12px }", "cy(.toast span) = cy(.toast button)"),
        check("phone", L("Up to 480px: stretched, 16px from the edges", "До 480px: розтягнуто, 16px від країв"), "@400 left(.toast) = 16", "@400 vw - right(.toast) = 16"),
        check("anim", L("It appears with an animation, but not with \"reduce motion\"", "З'являється з анімацією, але не за «зменшити рух»"), ".toast { animation-name: !none; animation-duration: >=0.1s }", "@reduce .toast { animation-name: none }"),
      ],
    }),
    cssPractice({
      slug: "gym-floating-label",
      title: L("Practice: A floating label", "Практика: Плаваючий підпис"),
      html: `<div class="field"><input id="a" placeholder=" "><label for="a">Email</label></div>
<div class="field"><input id="b" placeholder=" " value="Olena"><label for="b">Name</label></div>
`,
      starter: `.field { position: relative; margin-bottom: 24px; width: 260px; }
input { box-sizing: border-box; width: 100%; height: 56px; padding: 20px 12px 4px; font-size: 16px; }
`,
      solution: `.field { position: relative; margin-bottom: 24px; width: 260px; }
input { box-sizing: border-box; width: 100%; height: 56px; padding: 20px 12px 4px; font-size: 16px; }
label {
  position: absolute;
  left: 12px;
  top: 6px;
  font-size: 12px;
  color: teal;
  transition: 150ms;
  pointer-events: none;
}
input:placeholder-shown:not(:focus) + label {
  top: 18px;
  font-size: 16px;
  color: gray;
}
`,
      checks: [
        check("empty", L("Empty: the label is inside the field, 16px, `gray`", "Порожнє: підпис усередині поля, 16px, `gray`"), "#a + label { position: absolute; font-size: 16px; color: gray }", "top(#a + label) - top(#a) >= 12"),
        check("filled", L("Filled in: the label is small (12px), `teal`, at the top", "Заповнене: підпис малий (12px), `teal`, угорі"), "#b + label { font-size: 12px; color: teal }", "top(#b + label) - top(#b) <= 10"),
        check("focus", L("In focus: the same as when filled in", "У фокусі: так само, як заповнене"), "#a:focus + label { font-size: 12px; color: teal }"),
        check("click", L("A click on the label goes to the field (`pointer-events`)", "Клік по підпису потрапляє в поле (`pointer-events`)"), "label { pointer-events: none }"),
        check("smooth", L("Smoothly", "Плавно"), "label { transition-duration: >=0.1s }"),
      ],
    }),
  ],
};
