import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture } from "./shared";

export const cssArtModule: ModuleDef = {
  slug: "css-art",
  title: L("Gym 5: drawing with CSS", "Тренажер 5: малюємо на CSS"),
  slides: [
    lecture("art-tricks", L("Tricks for drawing", "Прийоми малювання")),
    cssPractice({
      slug: "art-flag",
      title: L("Practice: A flag", "Практика: Прапор"),
      html: `<div class="flag"></div>
`,
      solution: `.flag {
  width: 300px;
  height: 200px;
  background: linear-gradient(#0057b7 50%, #ffd700 50%);
  border-radius: 8px;
}
`,
      checks: [
        check("size", L("300×200px, 8px corners", "300×200px, кути 8px"), "width(.flag) = 300", "height(.flag) = 200", ".flag { border-top-left-radius: 8px }"),
        check("colors", L("`#0057b7` on top, `#ffd700` below", "Зверху `#0057b7`, знизу `#ffd700`"), ".flag { background-image: ~linear-gradient\\((to bottom, |180deg, )?rgb\\(0, 87, 183\\).*rgb\\(255, 215, 0\\) }"),
        check("sharp", L("The edge is sharp, at 50%", "Межа різка, на 50%"), ".flag { background-image: ~rgb\\(0, 87, 183\\)[^r]*50%, rgb\\(255, 215, 0\\) (0px|0%|50%) }"),
      ],
    }),
    cssPractice({
      slug: "art-smiley",
      title: L("Practice: A smiley", "Практика: Смайлик"),
      html: `<div class="face"><div class="smile"></div></div>
`,
      solution: `.face { width: 200px; height: 200px; border-radius: 50%; background: gold; position: relative; }
.face::before, .face::after {
  content: "";
  position: absolute;
  top: 60px;
  width: 24px;
  height: 36px;
  border-radius: 50%;
  background: black;
}
.face::before { left: 55px; }
.face::after { right: 55px; }
.smile {
  position: absolute;
  left: 50px;
  bottom: 40px;
  width: 100px;
  height: 50px;
  box-sizing: border-box;
  border: 8px solid black;
  border-top: 0;
  border-radius: 0 0 50px 50px;
}
`,
      checks: [
        check("face", L("A `gold` circle of 200px", "Коло `gold` 200px"), "width(.face) = 200", "height(.face) = 200", ".face { background-color: gold; border-top-left-radius: ~50%|1\\d\\dpx }"),
        check("eyes", L("Two black eyes: the same size, at the same height", "Двоє чорних очей: однакові, на одній висоті"), ".face::before { content: \"\"; position: absolute; background-color: black; width: >=10px }", ".face::after { content: \"\"; position: absolute; background-color: black; width: >=10px }", "num(.face::before, top) = num(.face::after, top)", "num(.face::before, left) = num(.face::after, right)"),
        check("smile", L("The smile: centered, in the lower half, with no top border", "Усмішка: по центру, у нижній половині, без верхньої рамки"), "cx(.smile) = cx(.face)", "top(.smile) > cy(.face)", ".smile { border-bottom-style: solid; border-top-width: 0; border-bottom-left-radius: >=20px }"),
      ],
    }),
    cssPractice({
      slug: "art-heart",
      title: L("Practice: A heart", "Практика: Серце"),
      html: `<div class="heart"></div>
`,
      starter: `body { padding: 60px; }
`,
      solution: `body { padding: 60px; }
.heart {
  width: 100px;
  height: 100px;
  background: crimson;
  rotate: 45deg;
  position: relative;
  animation: beat 1s infinite;
}
.heart::before, .heart::after {
  content: "";
  position: absolute;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: crimson;
}
.heart::before { left: -50px; top: 0; }
.heart::after { left: 0; top: -50px; }
@keyframes beat { 50% { scale: 1.1; } }
`,
      checks: [
        check("square", L("A 100px `crimson` square turned by 45°", "Квадрат 100px `crimson`, повернутий на 45°"), ".heart { width: 100px; height: 100px; background-color: crimson }", "css /rotate[:(]\\s*(45deg|-45deg)/"),
        check("circles", L("Two 100px circles, shifted by half", "Два кола 100px, зсунуті на половину"), ".heart::before { width: 100px; height: 100px; background-color: crimson; border-top-left-radius: ~50%|[5-9]\\dpx; position: absolute }", ".heart::after { width: 100px; height: 100px; background-color: crimson; position: absolute }", "css /-50(px|%)/"),
        check("beat", L("It beats forever", "Б'ється нескінченно"), ".heart { animation-iteration-count: infinite; animation-name: !none }"),
      ],
    }),
    cssPractice({
      slug: "art-moon",
      title: L("Practice: Moon and stars", "Практика: Місяць і зорі"),
      html: `<div class="sky"><div class="moon"></div></div>
`,
      starter: `.sky { height: 260px; }
`,
      solution: `.sky {
  height: 260px;
  background: radial-gradient(circle, white 1px, transparent 2px) 0 0 / 40px 40px, midnightblue;
  display: grid;
  place-items: center;
}
.moon {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  box-shadow: 30px 10px 0 0 lemonchiffon;
}
`,
      checks: [
        check("sky", L("A `midnightblue` sky", "Небо `midnightblue`"), ".sky { background-color: midnightblue }"),
        check("stars", L("Stars: a radial gradient that repeats every 40px", "Зорі: радіальний градієнт, що повторюється кожні 40px"), ".sky { background-image: ~radial-gradient; background-size: ~^40px }"),
        check("moon", L("The moon: a transparent 120px circle in the center of the sky", "Місяць: прозоре коло 120px по центру неба"), ".moon { background-color: transparent; border-top-left-radius: ~50%|[6-9]\\dpx }", "width(.moon) = 120", "cx(.moon) = cx(.sky)"),
        check("shadow", L("A sharp `lemonchiffon` shadow shifted to the right", "Різка тінь `lemonchiffon`, зсунута праворуч"), ".moon { box-shadow: ~rgb\\(255, 250, 205\\) [1-9]\\d*px -?\\d+px 0px }"),
      ],
    }),
    cssPractice({
      slug: "art-battery",
      title: L("Practice: A charging battery", "Практика: Батарея, що заряджається"),
      html: `<div class="bat" style="--level: 70"><i></i></div>
<div class="bat low" style="--level: 15"><i></i></div>
`,
      starter: `.bat { margin-bottom: 16px; }
`,
      solution: `.bat {
  margin-bottom: 16px;
  box-sizing: border-box;
  width: 120px;
  height: 56px;
  padding: 4px;
  border: 4px solid black;
  border-radius: 10px;
  position: relative;
}
.bat::after {
  content: "";
  position: absolute;
  right: -14px;
  top: 14px;
  width: 8px;
  height: 20px;
  background: black;
  border-radius: 0 4px 4px 0;
}
.bat i { display: block; height: 100%; width: calc(var(--level) * 1%); background: seagreen; border-radius: 4px; transition: width 500ms; }
.low i { background: crimson; }
`,
      checks: [
        check("body", L("The body: 120×56px in total, a 4px black border, 4px padding", "Корпус: разом 120×56px, чорна рамка 4px, padding 4px"), "width(.bat) = 120", "height(.bat) = 56", ".bat { border-top-width: 4px; border-top-color: black; border-top-style: solid; padding-left: 4px }"),
        check("cap", L("The contact on the right is a pseudo-element", "Контакт праворуч — псевдоелемент"), "css /\\.bat::?(after|before)/"),
        check("level", L("The level: 70% and 15% of the inside (104px)", "Рівень: 70% і 15% нутра (104px)"), "width(.bat:first-child i) = 72.8", "width(.low i) = 15.6", "css /var\\(\\s*--level/"),
        check("colors", L("`seagreen`, and `crimson` when low", "`seagreen`, а коли мало — `crimson`"), ".bat:not(.low) i { background-color: seagreen }", ".low i { background-color: crimson }"),
      ],
    }),
    cssPractice({
      slug: "art-bar-chart",
      title: L("Practice: A bar chart", "Практика: Стовпчикова діаграма"),
      html: `<div class="chart"><div class="bar" style="--v: 40" data-v="40"></div><div class="bar" style="--v: 75" data-v="75"></div><div class="bar best" style="--v: 100" data-v="100"></div><div class="bar" style="--v: 60" data-v="60"></div></div>
`,
      starter: `.chart { margin-top: 40px; }
`,
      solution: `.chart {
  margin-top: 40px;
  display: flex;
  align-items: flex-end;
  gap: 16px;
  height: 200px;
  border-bottom: 2px solid black;
}
.bar { flex: 1; height: calc(var(--v) * 1%); background: steelblue; border-radius: 8px 8px 0 0; position: relative; }
.bar::before { content: attr(data-v); position: absolute; bottom: 100%; width: 100%; text-align: center; }
.best { background: seagreen; }
`,
      checks: [
        check("base", L("The chart is 200px tall, bars stand on a 2px black line", "Діаграма заввишки 200px, стовпчики стоять на чорній лінії 2px"), "ch(.chart) = 200", ".chart { border-bottom-width: 2px; border-bottom-style: solid }", "bottom(.bar:nth-child(1)) = bottom(.bar:nth-child(2))", "bottom(.bar:nth-child(1)) = bottom(.chart) - 2"),
        check("heights", L("Heights: 40, 75, 100 and 60%", "Висоти: 40, 75, 100 і 60%"), "height(.bar:nth-child(1)) = 80", "height(.bar:nth-child(2)) = 150", "height(.bar:nth-child(4)) = 120"),
        check("equal", L("Equally wide, 16px apart", "Однаково широкі, проміжок 16px"), "width(.bar:nth-child(1)) = width(.bar:nth-child(3))", "left(.bar:nth-child(2)) - right(.bar:nth-child(1)) = 16"),
        check("value", L("The value is shown above the bar", "Значення показано над стовпчиком"), ".bar:nth-child(2)::before { content: \"75\"; position: absolute }", "css /attr\\(\\s*data-v/"),
        check("best", L("`steelblue`, the best one is `seagreen`", "`steelblue`, найкращий — `seagreen`"), ".bar:not(.best) { background-color: steelblue }", ".best { background-color: seagreen }"),
      ],
    }),
    cssPractice({
      slug: "art-cube",
      title: L("Practice: A 3D cube", "Практика: 3D-куб"),
      html: `<div class="scene"><div class="cube"><b class="f1">1</b><b class="f2">2</b><b class="f3">3</b><b class="f4">4</b><b class="f5">5</b><b class="f6">6</b></div></div>
`,
      starter: `.scene { margin: 80px; }
.cube b { display: grid; place-items: center; font-size: 32px; background: rgb(0 128 128 / 60%); color: white; border: 2px solid white; box-sizing: border-box; }
`,
      solution: `.scene { margin: 80px; perspective: 600px; }
.cube { width: 120px; height: 120px; position: relative; transform-style: preserve-3d; animation: spin 8s linear infinite; }
.cube b { display: grid; place-items: center; font-size: 32px; background: rgb(0 128 128 / 60%); color: white; border: 2px solid white; box-sizing: border-box; position: absolute; inset: 0; }
.f1 { transform: rotateY(0deg) translateZ(60px); }
.f2 { transform: rotateY(90deg) translateZ(60px); }
.f3 { transform: rotateY(180deg) translateZ(60px); }
.f4 { transform: rotateY(270deg) translateZ(60px); }
.f5 { transform: rotateX(90deg) translateZ(60px); }
.f6 { transform: rotateX(-90deg) translateZ(60px); }
@keyframes spin { to { transform: rotateX(360deg) rotateY(360deg); } }
@media (prefers-reduced-motion: reduce) { .cube { animation: none; } }
`,
      checks: [
        check("scene", L("The scene has perspective, the cube keeps 3D", "Сцена має перспективу, куб зберігає 3D"), ".scene { perspective: ~\\d+px }", ".cube { transform-style: preserve-3d }"),
        check("size", L("The cube is 120px, all the faces are in one place", "Куб 120px, усі грані в одному місці"), ".cube { width: 120px; height: 120px }", ".cube b { position: absolute; width: 120px; height: 120px }"),
        check("faces", L("Each face is turned its own way and moved 60px toward the viewer", "Кожну грань повернуто по-своєму й висунуто на 60px"), ".f1 { transform: ~matrix3d|translateZ }", ".f2 { transform: ~matrix3d }", ".f3 { transform: ~matrix3d }", ".f5 { transform: ~matrix3d }", ".f6 { transform: ~matrix3d }", "css /translateZ\\(\\s*60px\\s*\\)/"),
        check("spin", L("It spins forever, but not with \"reduce motion\"", "Крутиться нескінченно, але не за «зменшити рух»"), ".cube { animation-iteration-count: infinite; animation-name: !none }", "@reduce .cube { animation-name: none }"),
      ],
    }),
    cssPractice({
      slug: "art-patterns",
      title: L("Practice: Patterns", "Практика: Візерунки"),
      html: `<div class="p grid"></div><div class="p dots"></div><div class="p chess"></div>
`,
      starter: `.p { height: 120px; margin-bottom: 12px; }
`,
      solution: `.p { height: 120px; margin-bottom: 12px; }
.grid {
  background-image: linear-gradient(lightblue 1px, transparent 1px), linear-gradient(90deg, lightblue 1px, transparent 1px);
  background-size: 20px 20px;
}
.dots {
  background-color: pink;
  background-image: radial-gradient(circle, white 6px, transparent 7px);
  background-size: 30px 30px;
}
.chess {
  background: conic-gradient(black 25%, white 0 50%, black 0 75%, white 0) 0 0 / 40px 40px;
}
`,
      checks: [
        check("grid", L("Squares: two linear gradients, one of them at 90°, 20px cells", "Клітинка: два лінійні градієнти, один під 90°, крок 20px"), ".grid { background-image: ~linear-gradient.*linear-gradient; background-size: ~^20px( 20px)? }", ".grid { background-image: ~90deg|to right }"),
        check("dots", L("Polka dots: a radial gradient, 30px, on `pink`", "Горошок: радіальний градієнт, 30px, на `pink`"), ".dots { background-image: ~radial-gradient; background-size: ~^30px; background-color: pink }"),
        check("chess", L("A chessboard: a conic gradient of four quarters, 40px", "Шахівниця: конічний градієнт із чотирьох чвертей, 40px"), ".chess { background-image: ~conic-gradient; background-size: ~^40px }", "css /conic-gradient\\([^)]*(25%|90deg)[^)]*(50%|180deg)[^)]*(75%|270deg)/"),
      ],
    }),
  ],
};
