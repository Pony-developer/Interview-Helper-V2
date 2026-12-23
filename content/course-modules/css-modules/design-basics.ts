import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const designBasicsModule: ModuleDef = {
  slug: "design-basics",
  title: L("Design for developers", "Дизайн для розробників"),
  slides: [
    lecture("visual-hierarchy", L("Why a page looks good", "Чому сторінка гарна")),
    lecture("reading-mockups", L("From a mockup to code", "Від макета до коду")),
    cssPractice({
      slug: "spacing-groups",
      title: L("Practice: Show the groups with space", "Практика: Покажіть групи простором"),
      html: `<article>
  <h2 class="a">Delivery</h2>
  <p class="a-text">Two or three days by post.</p>
  <h2 class="b">Payment</h2>
  <p class="b-text">By card or in cash.</p>
</article>
`,
      starter: `h2, p { margin: 20px 0; }
`,
      solution: `h2 { margin: 48px 0 8px; }
p { margin: 0 0 8px; }
h2:first-child { margin-top: 0; }
`,
      checks: [
        check("near", L("A heading is exactly 8px above its own text", "Заголовок рівно за 8px над своїм текстом"), "top(.a-text) - bottom(.a) = 8", "top(.b-text) - bottom(.b) = 8"),
        check("far", L("…and 48px below the previous group", "…і за 48px під попередньою групою"), "top(.b) - bottom(.a-text) = 48"),
        check("first", L("The first heading has no margin on top", "Перший заголовок без відступу зверху"), ".a { margin-top: 0 }"),
      ],
    }),
    cssPractice({
      slug: "button-hierarchy",
      title: L("Practice: Three levels of buttons", "Практика: Три рівні кнопок"),
      html: `<div class="actions"><button class="btn primary">Save</button><button class="btn secondary">Save a draft</button><button class="btn text">Cancel</button></div>
`,
      starter: `.btn { padding: 10px 20px; border: 0; font-size: 16px; background: teal; color: white; }
`,
      solution: `.actions { display: flex; gap: 12px; }
.btn { padding: 10px 20px; border: 2px solid transparent; border-radius: 8px; font-size: 16px; background: none; color: teal; cursor: pointer; }
.primary { background: teal; color: white; }
.secondary { border-color: teal; }
.text { color: dimgray; }
`,
      checks: [
        check("primary", L("Primary: white on `teal`", "Головна: біле на `teal`"), ".primary { background-color: teal; color: white }"),
        check("secondary", L("Secondary: `teal` text and border, no background", "Другорядна: текст і рамка `teal`, без тла"), ".secondary { background-color: transparent; color: teal; border-top-color: teal; border-top-style: solid }"),
        check("text", L("Text: `dimgray`, with no background and no visible border", "Текстова: `dimgray`, без тла й видимої рамки"), ".text { background-color: transparent; color: dimgray; border-top-color: ~rgba\\(0, 0, 0, 0\\)|rgb\\(105, 105, 105\\) }"),
        check("height", L("All are equally tall, 12px apart", "Усі однакової висоти, проміжок 12px"), "height(.primary) = height(.secondary)", "height(.secondary) = height(.text)", "left(.secondary) - right(.primary) = 12"),
      ],
    }),
    cssPractice({
      slug: "mockup-to-code",
      title: L("Practice: Build from a spec", "Практика: Верстка за описом"),
      html: `<article class="card"><span class="tag">New</span><h3 class="title">Night hike to the lake</h3><p class="text">We start at ten in the evening and meet the sunrise at the top.</p></article>
`,
      solution: `.card {
  box-sizing: border-box;
  width: 340px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 24px;
  border-radius: 20px;
  box-shadow: 0 10px 30px -5px rgb(0 0 0 / 25%);
}
.card > * { margin: 0; }
.title { font-size: 22px; line-height: 28px; font-weight: bold; }
.text { font-size: 16px; line-height: 24px; color: #555555; }
.tag { padding: 4px 12px; border-radius: 100px; background: #e0f2f1; text-transform: uppercase; letter-spacing: 0.05em; font-size: 16px; }
`,
      checks: [
        check("card", L("The card: 340px in total, padding 24, radius 20", "Картка: разом 340px, padding 24, радіус 20"), "width(.card) = 340", ".card { padding-top: 24px; padding-left: 24px; border-top-left-radius: 20px }"),
        check("gap", L("12px between the parts (the default margins are gone)", "Між частинами 12px (типових відступів немає)"), "top(.title) - bottom(.tag) = 12", "top(.text) - bottom(.title) = 12"),
        check("shadow", L("The shadow as in the note", "Тінь, як у нотатці"), ".card { box-shadow: rgba(0, 0, 0, 0.25) 0px 10px 30px -5px }"),
        check("type", L("Title 22/28 bold; text 16/24 `#555555`", "Заголовок 22/28 жирний; текст 16/24 `#555555`"), ".title { font-size: 22px; line-height: 28px; font-weight: 700 }", ".text { font-size: 16px; line-height: 24px; color: #555555 }"),
        check("tag", L("The tag hugs its text: 4×12, radius 100, `#E0F2F1`, capitals, 5% spacing", "Тег за розміром тексту: 4×12, радіус 100, `#E0F2F1`, великі літери, відстань 5%"), "width(.tag) < 150", ".tag { padding-top: 4px; padding-left: 12px; border-top-left-radius: 100px; background-color: #e0f2f1; text-transform: uppercase; letter-spacing: >0.5px }"),
      ],
    }),
    quiz("design-quiz", L("Quiz: Design for developers", "Квіз: Дизайн для розробників"), [
      q(
        "close",
        L("How do you show that a caption belongs to a field?", "Як показати, що підпис належить полю?"),
        [
          L("Make it bigger", "Зробити його більшим"),
          L("Put a line between them", "Провести між ними лінію"),
          L("Put it close to the field", "Поставити ближче до поля"),
          L("Make it red", "Зробити його червоним"),
        ],
        "c",
        L("Put it closer to that field than to the others", "Поставити ближче до цього поля, ніж до інших"),
      ),
      q(
        "main",
        L("There are five filled green buttons on the screen. What's wrong?", "На екрані п'ять залитих зелених кнопок. Що не так?"),
        [
          L("The main action can't be seen", "Не видно головної дії"),
          L("There may be at most four", "Можна щонайбільше чотири"),
          L("Green isn't readable", "Зелений нечитабельний"),
          L("Nothing", "Нічого"),
        ],
        "a",
      ),
      q(
        "hug",
        L("What is Figma's \"Hug contents\" in CSS?", "Чим у CSS є «Hug contents» із Figma?"),
        [
          L("`width: fit-content`", "`width: fit-content`"),
          L("`flex: 1`", "`flex: 1`"),
          L("`width: 100%`", "`width: 100%`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
        ],
        "a",
      ),
      q(
        "lh",
        L("Figma: font 20, line height 30. What's in CSS?", "Figma: шрифт 20, висота рядка 30. Що в CSS?"),
        [
          L("`line-height: 20px`", "`line-height: 20px`"),
          L("`line-height: 0.66`", "`line-height: 0.66`"),
          L("`line-height: 1.5`", "`line-height: 1.5`"),
          L("`line-height: 2`", "`line-height: 2`"),
        ],
        "c",
      ),
      q(
        "copy",
        L("Why not copy CSS from Figma as it is?", "Чому не варто копіювати CSS із Figma як є?"),
        [
          L("It's always wrong", "Він завжди хибний"),
          L("It's written in Sass", "Він написаний на Sass"),
          L("Its sizes are fixed", "Там фіксовані розміри"),
          L("It's paid", "Він платний"),
        ],
        "c",
        L("It has fixed sizes that suit only one screen", "Там фіксовані розміри, що пасують лише одному екрану"),
      ),
    ]),
  ],
};
