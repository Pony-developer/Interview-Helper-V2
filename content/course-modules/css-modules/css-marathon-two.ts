import type { ModuleDef } from "../types";
import { L, q, quiz } from "./shared";

export const cssMarathonTwoModule: ModuleDef = {
  slug: "css-marathon-two",
  title: L("Quiz marathon 2", "Марафон квізів 2"),
  slides: [
    quiz("marathon-bugs", L("Quiz: What's wrong with this code?", "Квіз: Що не так із цим кодом?"), [
      q(
        "1",
        L("What's wrong?\n\n```css\n.card { display: flex; justify-items: center; }\n```", "Що не так?\n\n```css\n.card { display: flex; justify-items: center; }\n```"),
        [
          L("`center` is not a value", "`center` — не значення"),
          L("`justify-items` doesn't work in flex", "`justify-items` не працює у flex"),
          L("Nothing", "Нічого"),
          L("`display: flex` needs a width", "`display: flex` потребує ширини"),
        ],
        "b",
      ),
      q(
        "2",
        L("What's wrong?\n\n```css\n.a { margin: 10px 20px 30px 40px 50px; }\n```", "Що не так?\n\n```css\n.a { margin: 10px 20px 30px 40px 50px; }\n```"),
        [
          L("The last value is ignored", "Останнє значення ігнорується"),
          L("Nothing", "Нічого"),
          L("There are five values", "Значень аж п'ять"),
          L("Margins can't be 50px", "Відступи не можуть бути 50px"),
        ],
        "c",
        L("Five values: the whole declaration is ignored", "П'ять значень: усе оголошення ігнорується"),
      ),
      q(
        "3",
        L("What's wrong?\n\n```css\n.icon { width: 24; height: 24; }\n```", "Що не так?\n\n```css\n.icon { width: 24; height: 24; }\n```"),
        [
          L("24 is too small", "24 — замало"),
          L("Icons must be in `em`", "Іконки мають бути в `em`"),
          L("Nothing", "Нічого"),
          L("No units: the sizes are ignored", "Немає одиниць: розміри ігноруються"),
        ],
        "d",
      ),
      q(
        "4",
        L("What's wrong?\n\n```css\n.btn:hover { transition: background 200ms; background: teal; }\n```", "Що не так?\n\n```css\n.btn:hover { transition: background 200ms; background: teal; }\n```"),
        [
          L("`background` can't be animated", "`background` не анімується"),
          L("The change back is instant", "Повернення миттєве"),
          L("Nothing", "Нічого"),
          L("`200ms` must be `0.2s`", "`200ms` має бути `0.2s`"),
        ],
        "b",
        L("The change back is instant: `transition` should be on `.btn`", "Повернення миттєве: `transition` має бути на `.btn`"),
      ),
      q(
        "5",
        L("What's wrong?\n\n```css\n.modal { position: absolute; z-index: 9999; }\n.page { transform: translateX(0); }\n```", "Що не так?\n\n```css\n.modal { position: absolute; z-index: 9999; }\n.page { transform: translateX(0); }\n```"),
        [
          L("Nothing", "Нічого"),
          L("`9999` is too large", "`9999` — забагато"),
          L("`absolute` doesn't support `z-index`", "`absolute` не підтримує `z-index`"),
          L("`.page` creates a stacking context", "`.page` створює контекст накладання"),
        ],
        "d",
        L("If the modal is inside `.page`, it's trapped in its stacking context", "Якщо вікно всередині `.page`, воно в пастці її контексту накладання"),
      ),
      q(
        "6",
        L("What's wrong?\n\n```css\nimg { width: 100%; height: 300px; }\n```", "Що не так?\n\n```css\nimg { width: 100%; height: 300px; }\n```"),
        [
          L("The image is distorted", "Зображення спотворене"),
          L("`img` needs `display: block`", "`img` потребує `display: block`"),
          L("`100%` doesn't work on images", "`100%` не працює на зображеннях"),
          L("Nothing", "Нічого"),
        ],
        "a",
        L("The image is distorted: `object-fit` or `height: auto` is missing", "Зображення спотворене: бракує `object-fit` або `height: auto`"),
      ),
      q(
        "7",
        L("What's wrong?\n\n```css\n:root { --gap: 16px; }\n.list { gap: var(--Gap); }\n```", "Що не так?\n\n```css\n:root { --gap: 16px; }\n.list { gap: var(--Gap); }\n```"),
        [
          L("Nothing", "Нічого"),
          L("Variable names are case-sensitive", "Імена змінних чутливі до регістру"),
          L("`:root` is wrong", "`:root` хибний"),
          L("`gap` can't use variables", "`gap` не приймає змінних"),
        ],
        "b",
      ),
      q(
        "8",
        L("What's wrong?\n\n```css\n@media (min-width: 600px) and (max-width: 600px) { … }\n```", "Що не так?\n\n```css\n@media (min-width: 600px) and (max-width: 600px) { … }\n```"),
        [
          L("Nothing", "Нічого"),
          L("`and` isn't allowed", "`and` не дозволено"),
          L("`max-width` must be first", "`max-width` має бути першим"),
          L("It works only at exactly 600px", "Діє лише рівно на 600px"),
        ],
        "d",
      ),
      q(
        "9",
        L("What's wrong?\n\n```css\n.title { font: bold; }\n```", "Що не так?\n\n```css\n.title { font: bold; }\n```"),
        [
          L("No size and no family", "Немає розміру й родини"),
          L("Nothing", "Нічого"),
          L("`bold` must be `700`", "`bold` має бути `700`"),
          L("`.title` must be `h1`", "`.title` має бути `h1`"),
        ],
        "a",
        L("`font` needs at least a size and a family", "`font` потребує щонайменше розміру й родини"),
      ),
      q(
        "10",
        L("What's wrong?\n\n```css\na { outline: none; }\n```", "Що не так?\n\n```css\na { outline: none; }\n```"),
        [
          L("It removes the underline", "Прибирає підкреслення"),
          L("Keyboard users won't see the focus", "Користувачі клавіатури не бачитимуть фокуса"),
          L("Nothing", "Нічого"),
          L("`outline` doesn't exist for links", "`outline` не існує для посилань"),
        ],
        "b",
      ),
    ]),
    quiz("marathon-trivia", L("Quiz: Property trivia", "Квіз: Цікаве про властивості"), [
      q(
        "1",
        L("Which value of `display` hides an element's box but keeps its children?", "Яке значення `display` прибирає коробку елемента, але лишає дітей?"),
        [
          L("`hidden`", "`hidden`"),
          L("`contents`", "`contents`"),
          L("`flow-root`", "`flow-root`"),
          L("`none`", "`none`"),
        ],
        "b",
      ),
      q(
        "2",
        L("What does `inset: 0` set?", "Що задає `inset: 0`?"),
        [
          L("The padding", "Padding"),
          L("Only `top` and `left`", "Лише `top` і `left`"),
          L("The margin", "Margin"),
          L("All four sides", "Усі чотири сторони"),
        ],
        "d",
        L("`top`, `right`, `bottom` and `left`", "`top`, `right`, `bottom` і `left`"),
      ),
      q(
        "3",
        L("Which property sets the gap between lines of text in CSS columns?", "Яка властивість задає проміжок між колонками в CSS-колонках?"),
        [
          L("`line-gap`", "`line-gap`"),
          L("`columns-space`", "`columns-space`"),
          L("`column-gap`", "`column-gap`"),
          L("`text-gap`", "`text-gap`"),
        ],
        "c",
      ),
      q(
        "4",
        L("What does `place-self: center` set?", "Що задає `place-self: center`?"),
        [
          L("`margin: auto`", "`margin: auto`"),
          L("`text-align: center`", "`text-align: center`"),
          L("`align-self` and `justify-self`", "`align-self` and `justify-self`"),
          L("`position: center`", "`position: center`"),
        ],
        "c",
      ),
      q(
        "5",
        L("Which property makes a `textarea` grow with its text (new)?", "Яка властивість дає `textarea` рости разом із текстом (новинка)?"),
        [
          L("`height: fit-content`", "`height: fit-content`"),
          L("`field-sizing: content`", "`field-sizing: content`"),
          L("`grow: text`", "`grow: text`"),
          L("`resize: auto`", "`resize: auto`"),
        ],
        "b",
      ),
      q(
        "6",
        L("What does `aspect-ratio: 1` mean?", "Що означає `aspect-ratio: 1`?"),
        [
          L("The height doesn't change", "Висота не змінюється"),
          L("The width is 1px", "Ширина 1px"),
          L("Nothing without a height", "Нічого без висоти"),
          L("A square", "Квадрат"),
        ],
        "d",
      ),
      q(
        "7",
        L("What does `accent-color` affect?", "На що впливає `accent-color`?"),
        [
          L("All links", "Усі посилання"),
          L("The focus ring", "Кільце фокуса"),
          L("Form controls", "Елементи форм"),
          L("Selected text", "Виділений текст"),
        ],
        "c",
        L("Checkboxes, radio buttons, sliders and progress bars", "Прапорці, перемикачі, повзунки й смуги поступу"),
      ),
      q(
        "8",
        L("What does `pointer-events: none` do?", "Що робить `pointer-events: none`?"),
        [
          L("Hides the cursor", "Ховає курсор"),
          L("Disables the keyboard", "Вимикає клавіатуру"),
          L("Clicks go through the element", "Кліки проходять крізь елемент"),
          L("Removes hover styles in CSS files", "Прибирає стилі наведення у файлах CSS"),
        ],
        "c",
      ),
      q(
        "9",
        L("What does `user-select: none` do?", "Що робить `user-select: none`?"),
        [
          L("The element can't get focus", "Елемент не отримує фокусу"),
          L("The text can't be selected", "Текст не можна виділити"),
          L("The text is hidden", "Текст сховано"),
          L("The element can't be clicked", "Елемент не клікається"),
        ],
        "b",
      ),
      q(
        "10",
        L("Which property keeps an element's appearance when it's printed with its background?", "Яка властивість зберігає тло елемента на друку?"),
        [
          L("`color-scheme: print`", "`color-scheme: print`"),
          L("`print-color-adjust: exact`", "`print-color-adjust: exact`"),
          L("`@media print { all: keep }`", "`@media print { all: keep }`"),
          L("`print-background: on`", "`print-background: on`"),
        ],
        "b",
      ),
    ]),
  ],
};
