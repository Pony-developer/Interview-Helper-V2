import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture } from "./shared";

export const cssBattlesModule: ModuleDef = {
  slug: "css-battles",
  title: L("Gym 8: CSS battles", "Тренажер 8: CSS-батли"),
  slides: [
    lecture("battles-intro", L("Draw it exactly", "Намалюйте точно")),
    cssPractice({
      slug: "battle-target",
      title: L("Practice: Battle 1: a target", "Практика: Батл 1: мішень"),
      html: `<div class="stage"><div class="t"></div></div>
`,
      solution: `body { margin: 0; }
.stage { width: 400px; height: 300px; background: #5d3a3a; display: grid; place-items: center; }
.t { width: 40px; height: 40px; border-radius: 50%; background: #b5e0ba; box-shadow: 0 0 0 30px #5d3a3a, 0 0 0 80px #b5e0ba; }
`,
      checks: [
        check("stage", L("The stage: 400×300, `#5d3a3a`, at (0, 0)", "Сцена: 400×300, `#5d3a3a`, у точці (0, 0)"), "width(.stage) = 400", "height(.stage) = 300", "left(.stage) = 0", "top(.stage) = 0", ".stage { background-color: #5d3a3a }"),
        check("center", L("The inner 40px circle is exactly in the center", "Внутрішнє коло 40px точно по центру"), "width(.t) = 40", "cx(.t) = 200", "cy(.t) = 150", ".t { background-color: #b5e0ba; border-top-left-radius: ~50%|(2\\d|\\d\\d\\d?)px }"),
        check("rings", L("The rings: 100px `#5d3a3a` and 200px `#b5e0ba` (shadows of 30 and 80px, or elements)", "Кільця: 100px `#5d3a3a` і 200px `#b5e0ba` (тіні 30 і 80px або елементи)"), ".t { box-shadow: ~rgb\\(93, 58, 58\\) 0px 0px 0px 30px, rgb\\(181, 224, 186\\) 0px 0px 0px 80px }"),
      ],
    }),
    cssPractice({
      slug: "battle-steps",
      title: L("Practice: Battle 2: stairs", "Практика: Батл 2: сходинки"),
      html: `<div class="stage"><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>
`,
      solution: `body { margin: 0; }
.stage { width: 400px; height: 300px; background: #62374e; display: flex; align-items: flex-end; }
.stage i { width: 50px; background: #fdc57b; }
.s1 { height: 50px; }
.s2 { height: 100px; }
.s3 { height: 150px; }
`,
      checks: [
        check("stage", L("The stage: 400×300, `#62374e`, at (0, 0)", "Сцена: 400×300, `#62374e`, у точці (0, 0)"), "width(.stage) = 400", "height(.stage) = 300", "top(.stage) = 0", ".stage { background-color: #62374e }"),
        check("steps", L("Steps 50px wide: 50, 100, 150 tall, `#fdc57b`", "Сходинки завширшки 50px: заввишки 50, 100, 150, `#fdc57b`"), "width(.s1) = 50", "height(.s1) = 50", "height(.s2) = 100", "height(.s3) = 150", ".s2 { background-color: #fdc57b }"),
        check("place", L("On the bottom edge, from the left, without gaps", "На нижньому краю, зліва, без проміжків"), "left(.s1) = 0", "left(.s2) = 50", "left(.s3) = 100", "bottom(.s1) = 300", "bottom(.s3) = 300"),
      ],
    }),
    cssPractice({
      slug: "battle-pacman",
      title: L("Practice: Battle 3: a hungry circle", "Практика: Батл 3: голодне коло"),
      html: `<div class="stage"><div class="pac"></div><div class="dot"></div></div>
`,
      solution: `body { margin: 0; }
.stage { width: 400px; height: 300px; background: #0b2429; position: relative; }
.pac { position: absolute; left: 100px; top: 50px; width: 200px; height: 200px; border-radius: 50%; background: conic-gradient(from 135deg, transparent 0 90deg, #f3ac3c 0); }
.dot { position: absolute; left: 320px; top: 140px; width: 20px; height: 20px; border-radius: 50%; background: #f3ac3c; box-shadow: 30px 0 #f3ac3c, 60px 0 #f3ac3c; }
`,
      checks: [
        check("stage", L("The stage: 400×300, `#0b2429`, at (0, 0)", "Сцена: 400×300, `#0b2429`, у точці (0, 0)"), "width(.stage) = 400", "height(.stage) = 300", "top(.stage) = 0", ".stage { background-color: #0b2429 }"),
        check("pac", L("A 200px circle centered on the stage", "Коло 200px по центру сцени"), "width(.pac) = 200", "cx(.pac) = 200", "cy(.pac) = 150", ".pac { border-top-left-radius: ~50%|(1\\d\\d|\\d\\d\\d)px }"),
        check("mouth", L("The mouth: a conic gradient with a transparent 90° sector", "Рот: конічний градієнт із прозорим сектором 90°"), ".pac { background-image: ~conic-gradient\\(.*(rgba\\(0, 0, 0, 0\\)|transparent).*rgb\\(243, 172, 60\\) }"),
        check("dots", L("The first dot: 20px, centered at (330, 150); two more by shadows or elements", "Перша крапка: 20px із центром (330, 150); ще дві тінями або елементами"), "width(.dot) = 20", "cx(.dot) = 330", "cy(.dot) = 150", ".dot { background-color: #f3ac3c }", "css /box-shadow[^;]*30px[^;]*60px|\\.dot.*\\n?.*::(before|after)/"),
      ],
    }),
    cssPractice({
      slug: "battle-eyes",
      title: L("Practice: Battle 4: eyes", "Практика: Батл 4: очі"),
      html: `<div class="stage"><div class="eye a"></div><div class="eye b"></div></div>
`,
      solution: `body { margin: 0; }
.stage { width: 400px; height: 300px; background: #e3516e; display: flex; justify-content: center; align-items: center; gap: 20px; }
.eye { width: 120px; height: 120px; border-radius: 50%; background: #fade8b; position: relative; }
.eye::after { content: ""; position: absolute; right: 10px; top: 40px; width: 40px; height: 40px; border-radius: 50%; background: #51b5a9; }
`,
      checks: [
        check("stage", L("The stage: 400×300, `#e3516e`, at (0, 0)", "Сцена: 400×300, `#e3516e`, у точці (0, 0)"), "width(.stage) = 400", "height(.stage) = 300", "top(.stage) = 0", ".stage { background-color: #e3516e }"),
        check("eyes", L("Two 120px `#fade8b` circles at (130, 150) and (270, 150)", "Два кола 120px `#fade8b` у (130, 150) і (270, 150)"), "width(.a) = 120", "cx(.a) = 130", "cx(.b) = 270", "cy(.a) = 150", ".eye { background-color: #fade8b }"),
        check("pupils", L("Pupils: 40px `#51b5a9` circles, 10px from the right edge, vertically centered", "Зіниці: кола 40px `#51b5a9`, за 10px від правого краю, по центру вертикалі"), ".a::after { width: 40px; height: 40px; background-color: #51b5a9; right: 10px; top: 40px; position: absolute }", ".b::after { width: 40px; background-color: #51b5a9; right: 10px }"),
      ],
    }),
    cssPractice({
      slug: "battle-plus",
      title: L("Practice: Battle 5: a plus and a frame", "Практика: Батл 5: плюс і рамка"),
      html: `<div class="stage"><div class="plus"></div></div>
`,
      solution: `body { margin: 0; }
.stage { box-sizing: border-box; width: 400px; height: 300px; background: #222730; border: 10px solid #4cab9a; display: grid; place-items: center; }
.plus { width: 160px; height: 40px; background: white; position: relative; }
.plus::after { content: ""; position: absolute; left: 60px; top: -60px; width: 40px; height: 160px; background: white; }
`,
      checks: [
        check("stage", L("The stage: 400×300 in total, `#222730`, a 10px `#4cab9a` frame", "Сцена: разом 400×300, `#222730`, рамка 10px `#4cab9a`"), "width(.stage) = 400", "height(.stage) = 300", "top(.stage) = 0", ".stage { background-color: #222730; border-top-width: 10px; border-left-color: #4cab9a; border-bottom-style: solid }"),
        check("bar", L("The horizontal bar: 160×40, white, centered at (200, 150)", "Горизонтальна смуга: 160×40, біла, із центром (200, 150)"), "width(.plus) = 160", "height(.plus) = 40", "cx(.plus) = 200", "cy(.plus) = 150", ".plus { background-color: white }"),
        check("cross", L("The vertical bar: a 40×160 white pseudo-element through the same center", "Вертикальна смуга: білий псевдоелемент 40×160 через той самий центр"), ".plus::after { width: 40px; height: 160px; background-color: white; left: 60px; top: -60px }"),
      ],
    }),
    cssPractice({
      slug: "battle-sunset",
      title: L("Practice: Battle 6: a sunset", "Практика: Батл 6: захід сонця"),
      html: `<div class="stage"><div class="sun"></div><div class="sea"></div></div>
`,
      solution: `body { margin: 0; }
.stage { width: 400px; height: 300px; background: linear-gradient(#ffcf6e, #ff6b6b); position: relative; overflow: hidden; }
.sun { position: absolute; left: 140px; top: 140px; width: 120px; height: 120px; border-radius: 50%; background: #fff4d6; }
.sea { position: absolute; left: 0; bottom: 0; width: 100%; height: 100px; background: #2b4a6f; }
`,
      checks: [
        check("stage", L("The stage: 400×300 at (0, 0); the sky goes from `#ffcf6e` to `#ff6b6b`", "Сцена: 400×300 у (0, 0); небо від `#ffcf6e` до `#ff6b6b`"), "width(.stage) = 400", "height(.stage) = 300", "top(.stage) = 0", ".stage { background-image: ~linear-gradient\\((to bottom, |180deg, )?rgb\\(255, 207, 110\\).*rgb\\(255, 107, 107\\) }"),
        check("sea", L("The sea: the bottom 100px, full width, `#2b4a6f`", "Море: нижні 100px на всю ширину, `#2b4a6f`"), "top(.sea) = 200", "height(.sea) = 100", "width(.sea) = 400", ".sea { background-color: #2b4a6f }"),
        check("sun", L("The sun: a 120px `#fff4d6` circle centered at (200, 200)", "Сонце: коло 120px `#fff4d6` із центром (200, 200)"), "width(.sun) = 120", "cx(.sun) = 200", "cy(.sun) = 200", ".sun { background-color: #fff4d6; border-top-left-radius: ~50%|(6\\d|\\d\\d\\d)px }"),
        check("under", L("The sea is above the sun", "Море поверх сонця"), "css /\\.sun[\\s\\S]*\\.sea|z-index/"),
      ],
    }),
  ],
};
