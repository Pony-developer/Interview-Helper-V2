import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const graphicsModule: ModuleDef = {
  slug: "graphics",
  title: L("Canvas, geometry and colours", "Canvas, геометрія та кольори"),
  slides: [
    lecture("canvas-basics", L("Drawing on canvas", "Малювання на canvas")),
    lecture("geometry-colours", L("Geometry and colours for the frontend", "Геометрія та кольори для фронтенду")),
    jsPractice({
      slug: "colour-tools",
      title: L("Practice: Colour conversions and contrast", "Практика: Перетворення кольорів і контраст"),
      starter: `const hexToRgb = (hex) => ({ r: 0, g: 0, b: 0 });
const rgbToHex = ({ r, g, b }) => "#000000";
const rgbToHsl = ({ r, g, b }) => ({ h: 0, s: 0, l: 0 });
const contrast = (a, b) => 1;

console.log(hexToRgb("#1d4ed8"), hexToRgb("#fa0"));
console.log(rgbToHex({ r: 29, g: 78, b: 216 }), rgbToHex({ r: 0, g: 10, b: 255 }));
console.log(rgbToHsl(hexToRgb("#1d4ed8")), rgbToHsl({ r: 128, g: 128, b: 128 }), rgbToHsl({ r: 255, g: 0, b: 0 }));
for (const [fg, bg] of [["#000000", "#ffffff"], ["#777777", "#ffffff"], ["#1d4ed8", "#ffffff"], ["#ffffff", "#ffffff"]]) {
  const ratio = contrast(fg, bg);
  console.log(fg, "on", bg, ratio, ratio >= 4.5 ? "readable" : "too pale");
}
`,
      solution: `const hexToRgb = (hex) => {
  let digits = hex.replace("#", "");
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join("");
  const n = parseInt(digits, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

const rgbToHex = ({ r, g, b }) => "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");

const rgbToHsl = ({ r, g, b }) => {
  const [R, G, B] = [r, g, b].map((c) => c / 255);
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const luminance = (hex) => {
  const linear = Object.values(hexToRgb(hex)).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};

const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
};

console.log(hexToRgb("#1d4ed8"), hexToRgb("#fa0"));
console.log(rgbToHex({ r: 29, g: 78, b: 216 }), rgbToHex({ r: 0, g: 10, b: 255 }));
console.log(rgbToHsl(hexToRgb("#1d4ed8")), rgbToHsl({ r: 128, g: 128, b: 128 }), rgbToHsl({ r: 255, g: 0, b: 0 }));
for (const [fg, bg] of [["#000000", "#ffffff"], ["#777777", "#ffffff"], ["#1d4ed8", "#ffffff"], ["#ffffff", "#ffffff"]]) {
  const ratio = contrast(fg, bg);
  console.log(fg, "on", bg, ratio, ratio >= 4.5 ? "readable" : "too pale");
}
`,
      expectedOutput: "{ r: 29, g: 78, b: 216 } { r: 255, g: 170, b: 0 }\n#1d4ed8 #000aff\n{ h: 224, s: 76, l: 48 } { h: 0, s: 0, l: 50 } { h: 0, s: 100, l: 50 }\n#000000 on #ffffff 21 readable\n#777777 on #ffffff 4.48 too pale\n#1d4ed8 on #ffffff 6.7 readable\n#ffffff on #ffffff 1 too pale\n",
    }),
    jsPractice({
      slug: "collisions",
      title: L("Practice: Collisions in a game", "Практика: Зіткнення у грі"),
      starter: `const hitsRect = (p, r) => false;
const hitsCircle = (p, c) => false;
const overlap = (a, b) => false;
const step = (world) => ({ world, hits: [] });

console.log(hitsRect({ x: 5, y: 5 }, { x: 0, y: 0, w: 5, h: 5 }), hitsRect({ x: 6, y: 1 }, { x: 0, y: 0, w: 5, h: 5 }));
console.log(hitsCircle({ x: 3, y: 4 }, { x: 0, y: 0, r: 5 }), hitsCircle({ x: 4, y: 4 }, { x: 0, y: 0, r: 5 }));
console.log(overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }), overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 5, h: 5 }));

let world = {
  width: 100,
  height: 50,
  balls: [
    { id: "b", x: 10, y: 25, vx: 12, vy: 0, r: 5 },
    { id: "a", x: 50, y: 25, vx: -12, vy: 0, r: 5 },
    { id: "c", x: 92, y: 45, vx: 5, vy: 5, r: 5 },
  ],
};
for (let i = 1; i <= 3; i++) {
  const result = step(world);
  console.log(i, result.world.balls.map((b) => \`\${b.id}(\${b.x},\${b.y})\`).join(" "), result.hits);
  world = result.world;
}
`,
      solution: `const hitsRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const hitsCircle = (p, c) => Math.hypot(p.x - c.x, p.y - c.y) <= c.r;
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function bounce(position, speed, radius, size) {
  const next = position + speed;
  if (next - radius < 0 || next + radius > size) return [position - speed, -speed];
  return [next, speed];
}

function step(world) {
  const balls = world.balls.map((ball) => {
    const [x, vx] = bounce(ball.x, ball.vx, ball.r, world.width);
    const [y, vy] = bounce(ball.y, ball.vy, ball.r, world.height);
    return { ...ball, x, y, vx, vy };
  });
  const hits = [];
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const [a, b] = [balls[i], balls[j]];
      if (Math.hypot(a.x - b.x, a.y - b.y) <= a.r + b.r) hits.push([a.id, b.id].sort().join("-"));
    }
  }
  return { world: { ...world, balls }, hits };
}

console.log(hitsRect({ x: 5, y: 5 }, { x: 0, y: 0, w: 5, h: 5 }), hitsRect({ x: 6, y: 1 }, { x: 0, y: 0, w: 5, h: 5 }));
console.log(hitsCircle({ x: 3, y: 4 }, { x: 0, y: 0, r: 5 }), hitsCircle({ x: 4, y: 4 }, { x: 0, y: 0, r: 5 }));
console.log(overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }), overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 5, h: 5 }));

let world = {
  width: 100,
  height: 50,
  balls: [
    { id: "b", x: 10, y: 25, vx: 12, vy: 0, r: 5 },
    { id: "a", x: 50, y: 25, vx: -12, vy: 0, r: 5 },
    { id: "c", x: 92, y: 45, vx: 5, vy: 5, r: 5 },
  ],
};
for (let i = 1; i <= 3; i++) {
  const result = step(world);
  console.log(i, result.world.balls.map((b) => \`\${b.id}(\${b.x},\${b.y})\`).join(" "), result.hits);
  world = result.world;
}
`,
      expectedOutput: "true false\ntrue false\ntrue false\n1 b(22,25) a(38,25) c(87,40) []\n2 b(34,25) a(26,25) c(82,35) [ 'a-b' ]\n3 b(46,25) a(14,25) c(77,30) []\n",
    }),
    jsPractice({
      slug: "ascii-canvas",
      title: L("Practice: A canvas made of characters", "Практика: Полотно із символів"),
      starter: `class TextCanvas {
  constructor(width, height) {
    this.rows = Array.from({ length: height }, () => ".".repeat(width));
  }
  point(x, y, ch = "#") { return this; }
  line(x0, y0, x1, y1, ch = "#") { return this; }
  rect(x, y, w, h, ch = "#") { return this; }
  fill(x, y, ch) { return this; }
  toString() { return this.rows.join("\\n"); }
}

const canvas = new TextCanvas(16, 8)
  .rect(0, 0, 16, 8, "+")
  .line(2, 2, 13, 5, "\\\\")
  .line(13, 2, 2, 5, "/")
  .point(30, 30)
  .fill(7, 1, " ");
console.log(String(canvas));
console.log(String(new TextCanvas(5, 3).line(0, 0, 0, 2).line(4, 2, 1, 2, "-").fill(2, 0, "o")));
`,
      solution: `class TextCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.grid = Array.from({ length: height }, () => new Array(width).fill("."));
  }

  #get(x, y) {
    return this.grid[y]?.[x];
  }

  point(x, y, ch = "#") {
    if (this.#get(x, y) !== undefined) this.grid[y][x] = ch;
    return this;
  }

  line(x0, y0, x1, y1, ch = "#") {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let error = dx + dy;
    let [x, y] = [x0, y0];
    for (;;) {
      this.point(x, y, ch);
      if (x === x1 && y === y1) break;
      const e2 = 2 * error;
      if (e2 >= dy) {
        error += dy;
        x += sx;
      }
      if (e2 <= dx) {
        error += dx;
        y += sy;
      }
    }
    return this;
  }

  rect(x, y, w, h, ch = "#") {
    const right = x + w - 1;
    const bottom = y + h - 1;
    return this.line(x, y, right, y, ch).line(right, y, right, bottom, ch).line(right, bottom, x, bottom, ch).line(x, bottom, x, y, ch);
  }

  fill(x, y, ch) {
    const target = this.#get(x, y);
    if (target === undefined || target === ch) return this;
    const stack = [[x, y]];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      if (this.#get(cx, cy) !== target) continue;
      this.grid[cy][cx] = ch;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    return this;
  }

  toString() {
    return this.grid.map((row) => row.join("")).join("\\n");
  }
}

const canvas = new TextCanvas(16, 8)
  .rect(0, 0, 16, 8, "+")
  .line(2, 2, 13, 5, "\\\\")
  .line(13, 2, 2, 5, "/")
  .point(30, 30)
  .fill(7, 1, " ");
console.log(String(canvas));
console.log(String(new TextCanvas(5, 3).line(0, 0, 0, 2).line(4, 2, 1, 2, "-").fill(2, 0, "o")));
`,
      expectedOutput: "++++++++++++++++\n+              +\n+ \\\\        // +\n+   \\\\\\\\////   +\n+   ////\\\\\\\\   +\n+ //        \\\\ +\n+              +\n++++++++++++++++\n#oooo\n#oooo\n#----\n",
    }),
    quiz("graphics-quiz", L("Quiz: Canvas, geometry and colours", "Квіз: Canvas, геометрія та кольори"), [
      q(
        "origin",
        L("Where is the point `(0, 0)` on a canvas, and where does `y` grow?", "Де на canvas точка `(0, 0)` і куди зростає `y`?"),
        [
          L("In the centre; `y` grows upwards", "У центрі; `y` зростає вгору"),
          L("In the bottom left corner; `y` grows upwards", "У лівому нижньому куті; `y` зростає вгору"),
          L("In the top right corner; `y` grows downwards", "У правому верхньому куті; `y` зростає вниз"),
          L("In the top left corner; `y` grows downwards", "У лівому верхньому куті; `y` зростає вниз"),
        ],
        "d",
      ),
      q(
        "blurry",
        L("Why is a canvas blurry on a phone, and what fixes it?", "Чому canvas розмитий на телефоні й що це виправляє?"),
        [
          L("It needs `image-rendering: blur`", "Потрібен `image-rendering: blur`"),
          L("The bitmap has too few pixels", "У растрі замало пікселів"),
          L("Phones don't support canvas", "Телефони не підтримують canvas"),
          L("`ctx.font` is too small", "`ctx.font` замалий"),
        ],
        "b",
        L("The bitmap has fewer pixels than the screen; multiply its size by `devicePixelRatio` and scale the context", "У растрі менше пікселів, ніж на екрані; помножити розмір на `devicePixelRatio` і масштабувати контекст"),
      ),
      q(
        "svg-or-canvas",
        L("Which is the better choice for a chart of 15 bars with tooltips and keyboard support?", "Що краще для графіка на 15 стовпців з підказками та підтримкою клавіатури?"),
        [
          L("SVG", "SVG"),
          L("WebGL", "WebGL"),
          L("A table of images", "Таблиця зображень"),
          L("Canvas", "Canvas"),
        ],
        "a",
      ),
      q(
        "hex",
        L("Which RGB is `#ff8000`?", "Який RGB у `#ff8000`?"),
        [
          L("`255, 80, 0`", "`255, 80, 0`"),
          L("`128, 255, 0`", "`128, 255, 0`"),
          L("`255, 128, 0`", "`255, 128, 0`"),
          L("`16, 8, 0`", "`16, 8, 0`"),
        ],
        "c",
      ),
      q(
        "lerp",
        L("What does `lerp(10, 20, 0.25)` give if `lerp = (a, b, t) => a + (b - a) * t`?", "Що дасть `lerp(10, 20, 0.25)`, якщо `lerp = (a, b, t) => a + (b - a) * t`?"),
        [
          L("`12.5`", "`12.5`"),
          L("`15`", "`15`"),
          L("`5`", "`5`"),
          L("`2.5`", "`2.5`"),
        ],
        "a",
      ),
      q(
        "wcag",
        L("What contrast does WCAG require for ordinary text?", "Який контраст вимагає WCAG для звичайного тексту?"),
        [
          L("At least 10 : 1", "Щонайменше 10 : 1"),
          L("Exactly 1 : 1", "Рівно 1 : 1"),
          L("At least 2 : 1", "Щонайменше 2 : 1"),
          L("At least 4.5 : 1", "Щонайменше 4,5 : 1"),
        ],
        "d",
      ),
      q(
        "lighter",
        L("How is it easiest to make a colour lighter in code?", "Як найпростіше освітлити колір у коді?"),
        [
          L("Divide RGB by 2", "Поділити RGB на 2"),
          L("Convert to HSL and increase L", "Перевести в HSL і збільшити L"),
          L("Increase only the red channel", "Збільшити лише червоний канал"),
          L("Add 1 to the hex string", "Додати 1 до рядка hex"),
        ],
        "b",
      ),
    ]),
  ],
};
