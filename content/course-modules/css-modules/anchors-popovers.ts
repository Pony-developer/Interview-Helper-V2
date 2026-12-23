import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const anchorsPopoversModule: ModuleDef = {
  slug: "anchors-popovers",
  title: L("Anchors and popovers", "Якорі та popover"),
  slides: [
    lecture("anchor-positioning", L("Anchor positioning", "Прив'язка до якоря")),
    cssPractice({
      slug: "anchor-tooltip",
      title: L("Practice: A tooltip on an anchor", "Практика: Підказка на якорі"),
      html: `<div class="space"></div>
<button class="btn">Delete</button>
<p>Some text</p>
<div class="tip">This can't be undone</div>
`,
      starter: `.space { height: 100px; }
.btn { margin-left: 200px; }
.tip { background: black; color: white; padding: 6px 10px; border-radius: 6px; width: max-content; }
`,
      solution: `.space { height: 100px; }
.btn { margin-left: 200px; anchor-name: --del; }
.tip {
  background: black; color: white; padding: 6px 10px; border-radius: 6px; width: max-content;
  position: absolute;
  position-anchor: --del;
  position-area: top;
  margin-bottom: 8px;
}
`,
      checks: [
        check("above", L("The tooltip is 8px above the button", "Підказка за 8px над кнопкою"), "top(.btn) - bottom(.tip) = 8"),
        check("center", L("It's centered on the button", "Вона по центру кнопки"), "cx(.tip) = cx(.btn)"),
        check("anchor", L("Made with an anchor", "Зроблено через якір"), ".btn { anchor-name: ~^--\\w }", ".tip { position: absolute; position-anchor: ~^--\\w }"),
      ],
    }),
    cssPractice({
      slug: "anchor-dropdown",
      title: L("Practice: A dropdown as wide as its field", "Практика: Випадний список завширшки з поле"),
      html: `<label class="field">City <input class="city" value="Lv"></label>
<ul class="options"><li>Lviv</li><li>Lviv region</li></ul>
`,
      starter: `.field { display: block; margin: 40px 0 0 120px; }
.city { width: 220px; }
.options { list-style: none; margin: 0; padding: 4px 0; background: white; border: 1px solid silver; box-sizing: border-box; }
`,
      solution: `.field { display: block; margin: 40px 0 0 120px; }
.city { width: 220px; anchor-name: --city; }
.options {
  list-style: none; margin: 0; padding: 4px 0; background: white; border: 1px solid silver; box-sizing: border-box;
  position: absolute;
  position-anchor: --city;
  top: calc(anchor(bottom) + 4px);
  left: anchor(left);
  width: anchor-size(width);
}
`,
      checks: [
        check("below", L("4px under the field", "За 4px під полем"), "top(.options) - bottom(.city) = 4"),
        check("left", L("Starts at the field's left edge", "Починається від лівого краю поля"), "left(.options) = left(.city)"),
        check("width", L("Exactly as wide as the field", "Рівно завширшки з поле"), "width(.options) = width(.city)", "css /anchor-size\\(/"),
      ],
    }),
    quiz("anchors-quiz", L("Quiz: Anchors and popovers", "Квіз: Якорі та popover"), [
      q(
        "name",
        L("Which property marks an element as an anchor?", "Яка властивість робить елемент якорем?"),
        [
          L("`position-anchor`", "`position-anchor`"),
          L("`id`", "`id`"),
          L("`anchor-name`", "`anchor-name`"),
          L("`anchor`", "`anchor`"),
        ],
        "c",
      ),
      q(
        "area",
        L("What does `position-area: bottom` do?", "Що робить `position-area: bottom`?"),
        [
          L("Places the element under its anchor", "Ставить елемент під якорем"),
          L("Hides it at the bottom", "Ховає його внизу"),
          L("Sticks it to the bottom of the page", "Приклеює до низу сторінки"),
          L("Aligns its text to the bottom", "Вирівнює текст донизу"),
        ],
        "a",
      ),
      q(
        "flip",
        L("What does `position-try-fallbacks: flip-block` give?", "Що дає `position-try-fallbacks: flip-block`?"),
        [
          L("It adds a scrollbar", "Додає смугу прокрутки"),
          L("If there's no room below, it's placed above", "Якщо внизу немає місця, ставить зверху"),
          L("It hides the element", "Ховає елемент"),
          L("It turns the element upside down", "Перевертає елемент"),
        ],
        "b",
      ),
      q(
        "size",
        L("How do you make a menu exactly as wide as its button?", "Як зробити меню рівно завширшки з кнопку?"),
        [
          L("`width: anchor(width)`", "`width: anchor(width)`"),
          L("`width: 100%`", "`width: 100%`"),
          L("`width: inherit`", "`width: inherit`"),
          L("`width: anchor-size(width)`", "`width: anchor-size(width)`"),
        ],
        "d",
      ),
      q(
        "pair",
        L("Why combine `popover` with anchors?", "Навіщо поєднувати `popover` з якорями?"),
        [
          L("One shows it, the other places it", "Один показує, інший ставить"),
          L("It's faster", "Так швидше"),
          L("Anchors work only in popovers", "Якорі працюють лише в popover"),
          L("Popover has no position otherwise", "Інакше popover не має позиції"),
        ],
        "a",
        L("The popover gives showing and the top layer, the anchor gives the place", "Popover дає показ і верхній шар, якір — місце"),
      ),
    ]),
  ],
};
