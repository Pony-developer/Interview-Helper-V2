import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const backgroundsBordersModule: ModuleDef = {
  slug: "backgrounds-borders",
  title: L("Backgrounds, borders and shadows", "Тло, рамки й тіні"),
  slides: [
    lecture("backgrounds", L("Backgrounds and gradients", "Тло та градієнти")),
    lecture("borders-shadows", L("Borders, corners and shadows", "Рамки, кути й тіні")),
    cssPractice({
      slug: "hero-overlay",
      title: L("Practice: A hero with an overlay", "Практика: Банер із затемненням"),
      html: `<header class="hero">
  <h1>Find your trail</h1>
  <p>120 routes for every level</p>
</header>
`,
      starter: `.hero {
  background-image: linear-gradient(to right, skyblue, palegreen);
  padding: 80px 24px;
}
`,
      solution: `.hero {
  background-image:
    linear-gradient(rgb(0 0 0 / 60%), rgb(0 0 0 / 60%)),
    linear-gradient(to right, skyblue, palegreen);
  padding: 80px 24px;
  color: white;
  text-align: center;
}
.hero h1 {
  text-shadow: 0 2px 4px black;
}
`,
      checks: [
        check("layers", L("Two background layers; the dark half-transparent one is first", "Два шари тла; темний напівпрозорий — перший"), ".hero { background-image: ~^linear-gradient\\((to bottom, )?rgba\\(0, 0, 0, 0\\.\\d+\\).*linear-gradient\\(.*135, 206, 235 }"),
        check("text", L("White text, centered", "Білий текст по центру"), ".hero { color: white; text-align: center }"),
        check("shadow", L("The heading has a text shadow", "У заголовка є тінь тексту"), ".hero h1 { text-shadow: !none }"),
      ],
    }),
    cssPractice({
      slug: "warning-stripes",
      title: L("Practice: Warning stripes", "Практика: Попереджувальні смуги"),
      html: `<div class="tape">CAUTION</div>
<div class="progress"></div>
`,
      starter: `.tape { padding: 24px; font-weight: bold; }
.progress { height: 20px; margin-top: 16px; }
`,
      solution: `.tape {
  padding: 24px;
  font-weight: bold;
  background: repeating-linear-gradient(45deg, gold 0 20px, black 20px 40px);
}
.progress {
  height: 20px;
  margin-top: 16px;
  background: linear-gradient(to right, seagreen 70%, lightgray 70%);
  border-radius: 999px;
}
`,
      checks: [
        check("tape", L("The tape: `repeating-linear-gradient` at 45deg, `gold` and `black`", "Стрічка: `repeating-linear-gradient` під кутом 45deg, `gold` і `black`"), ".tape { background-image: ~^repeating-linear-gradient\\(45deg, rgb\\(255, 215, 0\\).*rgb\\(0, 0, 0\\) }"),
        check("bar", L("Progress: `seagreen` up to 70%, then `lightgray` at once", "Поступ: `seagreen` до 70%, далі одразу `lightgray`"), ".progress { background-image: ~linear-gradient\\((to right|90deg), rgb\\(46, 139, 87\\).*70%, rgb\\(211, 211, 211\\) (0px|0%|70%) }"),
        check("round", L("The bar has fully rounded ends", "Кінці смуги повністю заокруглені"), ".progress { border-top-left-radius: >=10px }"),
      ],
    }),
    cssPractice({
      slug: "avatar-cards",
      title: L("Practice: Cards, avatars and badges", "Практика: Картки, аватари й бейджі"),
      html: `<div class="card">
  <div class="avatar">MS</div>
  <strong>Maria Savchuk</strong>
  <span class="badge">online</span>
</div>
`,
      starter: `.card { width: 260px; margin: 24px; padding: 20px; text-align: center; background: white; }
.avatar { width: 80px; height: 80px; line-height: 80px; margin: 0 auto 12px; background: plum; }
.badge { background: palegreen; padding: 2px 10px; }
`,
      solution: `.card {
  width: 260px; margin: 24px; padding: 20px; text-align: center; background: white;
  border: 1px solid gainsboro;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 15%);
}
.avatar {
  width: 80px; height: 80px; line-height: 80px; margin: 0 auto 12px; background: plum;
  border-radius: 50%;
  box-shadow: 0 0 0 4px gold;
}
.badge {
  background: palegreen; padding: 2px 10px;
  border-radius: 999px;
}
`,
      checks: [
        check("card", L("The card: a 1px `gainsboro` border and 16px corners", "Картка: рамка 1px `gainsboro`, кути 16px"), ".card { border-top-width: 1px; border-top-style: solid; border-top-color: gainsboro; border-top-left-radius: 16px }"),
        check("shadow", L("The card's shadow: 0 right, 8px down, 24px blur, half-transparent black", "Тінь картки: 0 праворуч, 8px униз, розмиття 24px, напівпрозора чорна"), ".card { box-shadow: ~rgba\\(0, 0, 0, 0\\.\\d+\\) 0px 8px 24px 0px }"),
        check("circle", L("The avatar is a circle", "Аватар круглий"), ".avatar { border-top-left-radius: ~50%|[4-9]\\d }", ".avatar { border-bottom-right-radius: ~50%|[4-9]\\d }"),
        check("ring", L("A 4px `gold` ring around the avatar, made with a shadow, so the size stays 80px", "Кільце 4px `gold` навколо аватара — тінню, тож розмір лишається 80px"), ".avatar { box-shadow: ~rgb\\(255, 215, 0\\) 0px 0px 0px 4px }", "width(.avatar) = 80"),
        check("pill", L("The badge is a pill", "Бейдж у формі пігулки"), ".badge { border-top-left-radius: >=10px }"),
      ],
    }),
    quiz("backgrounds-quiz", L("Quiz: Backgrounds and borders", "Квіз: Тло та рамки"), [
      q(
        "cover",
        L("Which `background-size` fills the box completely and cuts off the extra?", "Який `background-size` повністю заповнить коробку й обріже зайве?"),
        [
          L("`100%`", "`100%`"),
          L("`cover`", "`cover`"),
          L("`auto`", "`auto`"),
          L("`contain`", "`contain`"),
        ],
        "b",
      ),
      q(
        "order",
        L("Two backgrounds are listed with a comma. Which one is on top?", "Два тла перелічено через кому. Яке зверху?"),
        [
          L("The last", "Останнє"),
          L("The one with `z-index`", "Те, що має `z-index`"),
          L("The first", "Перше"),
          L("They mix half and half", "Змішуються навпіл"),
        ],
        "c",
      ),
      q(
        "noborder",
        L("Why is there no border?\n\n```css\n.x { border: 3px red; }\n```", "Чому рамки немає?\n\n```css\n.x { border: 3px red; }\n```"),
        [
          L("No style, such as `solid`", "Немає стилю, наприклад `solid`"),
          L("No radius", "Немає радіуса"),
          L("3px is too thin", "3px — затонко"),
          L("`red` must be in hex", "`red` має бути в hex"),
        ],
        "a",
      ),
      q(
        "circle",
        L("How do you make a circle of a 60×60 square?", "Як зробити коло з квадрата 60×60?"),
        [
          L("`border-radius: 10px`", "`border-radius: 10px`"),
          L("`border: circle`", "`border: circle`"),
          L("`shape: circle`", "`shape: circle`"),
          L("`border-radius: 50%`", "`border-radius: 50%`"),
        ],
        "d",
      ),
      q(
        "ring",
        L("Which shadow looks like a 3px ring?", "Яка тінь має вигляд кільця 3px?"),
        [
          L("`box-shadow: 0 3px gold`", "`box-shadow: 0 3px gold`"),
          L("`box-shadow: 0 0 3px gold`", "`box-shadow: 0 0 3px gold`"),
          L("`box-shadow: 0 0 0 3px gold`", "`box-shadow: 0 0 0 3px gold`"),
          L("`box-shadow: 3px 3px 3px gold`", "`box-shadow: 3px 3px 3px gold`"),
        ],
        "c",
      ),
      q(
        "drop",
        L("You need a shadow along the outline of a transparent PNG. Use…", "Потрібна тінь за контуром прозорого PNG. Беремо…"),
        [
          L("`outline`", "`outline`"),
          L("`filter: drop-shadow()`", "`filter: drop-shadow()`"),
          L("`text-shadow`", "`text-shadow`"),
          L("`box-shadow`", "`box-shadow`"),
        ],
        "b",
      ),
      q(
        "shorthand",
        L("Will `cover` work?\n\n```css\n.x {\n  background-size: cover;\n  background: url(a.jpg);\n}\n```", "Чи спрацює `cover`?\n\n```css\n.x {\n  background-size: cover;\n  background: url(a.jpg);\n}\n```"),
        [
          L("Only with `!important` on `background`", "Лише з `!important` у `background`"),
          L("Yes", "Так"),
          L("Only in Chrome", "Лише в Chrome"),
          L("No, the shorthand resets it", "Ні, скорочення його скидає"),
        ],
        "d",
      ),
    ]),
  ],
};
