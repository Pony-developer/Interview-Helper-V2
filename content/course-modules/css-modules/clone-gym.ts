import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture } from "./shared";

export const cloneGymModule: ModuleDef = {
  slug: "clone-gym",
  title: L("Gym 7: clone famous interfaces", "Тренажер 7: клони відомих інтерфейсів"),
  slides: [
    lecture("clone-method", L("How to clone an interface", "Як клонувати інтерфейс")),
    cssPractice({
      slug: "clone-search",
      title: L("Practice: A search start page", "Практика: Стартова сторінка пошуку"),
      html: `<div class="page">
  <nav class="top"><a href="#">Mail</a><a href="#">Images</a><button class="sign">Sign in</button></nav>
  <main class="center">
    <h1 class="logo">Searchly</h1>
    <input class="q" aria-label="Search">
    <div class="buttons"><button>Search</button><button>I'm lucky</button></div>
  </main>
</div>
`,
      starter: `body { margin: 0; font-family: Arial, sans-serif; }
* { box-sizing: border-box; }
`,
      solution: `body { margin: 0; font-family: Arial, sans-serif; }
* { box-sizing: border-box; }
.page { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr; }
.top { display: flex; justify-content: flex-end; align-items: center; gap: 16px; padding: 12px 24px; }
.sign { background: #0b57d0; color: white; border: 0; border-radius: 999px; padding: 10px 20px; }
.center { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding: 0 16px; margin-bottom: 15vh; }
.logo { font-size: 72px; margin: 0; }
.q { width: min(580px, 100%); height: 48px; border: 1px solid #dfe1e5; border-radius: 24px; padding: 0 20px; font: inherit; }
.q:hover, .q:focus { box-shadow: 0 1px 6px rgb(32 33 36 / 28%); border-color: transparent; outline: none; }
.buttons { display: flex; gap: 12px; }
`,
      checks: [
        check("page", L("The page is as tall as the window", "Сторінка заввишки як вікно"), "height(.page) = vh"),
        check("top", L("Links at the top right, 24px from the edge; the button is a `#0b57d0` pill", "Посилання вгорі праворуч, за 24px від краю; кнопка — «пігулка» `#0b57d0`"), "vw - right(.sign) = 24", "cy(.top a) = cy(.sign)", ".sign { background-color: #0b57d0; border-top-left-radius: >=18px }"),
        check("center", L("The logo, field and buttons are centered horizontally", "Логотип, поле й кнопки по центру горизонталі"), "cx(.logo) * 2 = vw", "cx(.q) * 2 = vw", "cx(.buttons) * 2 = vw"),
        check("middle", L("The block is in the upper half of the free space, not at the top", "Блок у верхній половині вільного простору, не вгорі"), "top(.logo) > 150", "bottom(.buttons) < vh * 0.75"),
        check("field", L("The field: 580px, 48px, radius 24, `#dfe1e5` border", "Поле: 580px, 48px, радіус 24, рамка `#dfe1e5`"), "width(.q) = 580", "height(.q) = 48", ".q { border-top-left-radius: 24px; border-top-color: #dfe1e5 }"),
        check("shadow", L("Hover or focus gives a shadow", "Наведення чи фокус дає тінь"), ".q:hover { box-shadow: !none }", ".q:focus { box-shadow: !none }"),
        check("phone", L("400px: the field fits with 16px on the sides", "400px: поле вміщається, по 16px з боків"), "@400 width(.q) = 368", "@400 sw(html) <= 400"),
      ],
    }),
    cssPractice({
      slug: "clone-video-grid",
      title: L("Practice: A video grid", "Практика: Сітка відео"),
      html: `<div class="grid">
  <article class="v"><div class="thumb"><span class="dur">12:04</span></div><div class="meta"><span class="ch"></span><div><h3 class="title">How to build a tent in the rain without getting wet: ten simple tricks from experienced hikers</h3><p class="by">Trail Channel · 1.2M views</p></div></div></article>
  <article class="v"><div class="thumb"><span class="dur">3:15</span></div><div class="meta"><span class="ch"></span><div><h3 class="title">Short title</h3><p class="by">Mountains · 9K views</p></div></div></article>
  <article class="v"><div class="thumb"><span class="dur">48:00</span></div><div class="meta"><span class="ch"></span><div><h3 class="title">A full walk through the Carpathians</h3><p class="by">Trail Channel · 450K views</p></div></div></article>
</div>
`,
      starter: `body { font-family: Roboto, Arial, sans-serif; }
.thumb { background: linear-gradient(135deg, seagreen, skyblue); }
.ch { background: coral; }
`,
      solution: `body { font-family: Roboto, Arial, sans-serif; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 40px 16px; }
.thumb { background: linear-gradient(135deg, seagreen, skyblue); aspect-ratio: 16 / 9; border-radius: 12px; position: relative; }
.dur { position: absolute; right: 8px; bottom: 8px; background: rgb(0 0 0 / 80%); color: white; font-size: 12px; padding: 1px 4px; border-radius: 4px; }
.meta { display: flex; gap: 12px; margin-top: 12px; }
.ch { flex: none; width: 36px; height: 36px; border-radius: 50%; background: coral; }
.title { margin: 0 0 4px; font-size: 16px; line-height: 22px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.by { margin: 0; color: #606060; font-size: 14px; }
`,
      checks: [
        check("grid", L("Columns from 240px: three at 800px, one at 400px; 16px between columns", "Колонки від 240px: три за 800px, одна за 400px; 16px між колонками"), "cols(.v) = 3", "@400 cols(.v) = 1", "left(.v:nth-child(2)) - right(.v:nth-child(1)) = 16"),
        check("thumb", L("The preview is 16:9 with 12px corners", "Прев'ю 16:9 із кутами 12px"), "width(.thumb) * 9 = height(.thumb) * 16", ".thumb { border-top-left-radius: 12px }"),
        check("dur", L("The duration: white on dark, 8px from the bottom right corner", "Тривалість: біле на темному, за 8px від правого нижнього кута"), "right(.v:nth-child(1) .thumb) - right(.v:nth-child(1) .dur) = 8", "bottom(.v:nth-child(1) .thumb) - bottom(.v:nth-child(1) .dur) = 8", ".dur { color: white; background-color: ~rgba\\(0, 0, 0, 0\\.[5-9] }"),
        check("ch", L("A 36px round avatar to the left of the text, 12px away", "Кругла аватарка 36px ліворуч від тексту, за 12px"), "width(.ch) = 36", "height(.ch) = 36", ".ch { border-top-left-radius: ~50%|(1[89]|[2-9]\\d)px }", "left(.v:nth-child(1) .title) - right(.v:nth-child(1) .ch) = 12"),
        check("title", L("The title: 16px, at most two 22px lines", "Назва: 16px, щонайбільше два рядки по 22px"), ".title { font-size: 16px; line-height: 22px }", "height(.v:nth-child(1) .title) = 44", "height(.v:nth-child(2) .title) = 22"),
        check("by", L("The channel: 14px, `#606060`", "Канал: 14px, `#606060`"), ".by { font-size: 14px; color: #606060 }"),
      ],
    }),
    cssPractice({
      slug: "clone-post",
      title: L("Practice: A social post", "Практика: Допис у соцмережі"),
      html: `<article class="post">
  <span class="ava"></span>
  <div class="body">
    <header class="head"><b class="name">Olena Koval</b><span class="handle">@olena_koval_frontend_developer_from_kyiv</span><time>2h</time></header>
    <p class="text">Finally finished my first layout with Grid and container queries!</p>
    <div class="pic"></div>
    <footer class="actions"><button>💬 12</button><button>🔁 4</button><button>♥ 128</button><button>↗</button></footer>
  </div>
</article>
`,
      starter: `* { box-sizing: border-box; }
.post { width: 480px; font-family: system-ui, sans-serif; font-size: 15px; }
.ava { background: plum; }
.pic { background: linear-gradient(seagreen, gold); }
.actions button { border: 0; background: none; }
`,
      solution: `* { box-sizing: border-box; }
.post { width: 480px; font-family: system-ui, sans-serif; font-size: 15px; display: flex; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #eff3f4; }
.ava { background: plum; flex: none; width: 40px; height: 40px; border-radius: 50%; }
.body { flex: 1; min-width: 0; }
.head { display: flex; gap: 4px; white-space: nowrap; }
.handle { overflow: hidden; text-overflow: ellipsis; color: #536471; min-width: 0; }
.head time { color: #536471; margin-left: auto; padding-left: 8px; }
.text { margin: 2px 0 12px; }
.pic { background: linear-gradient(seagreen, gold); aspect-ratio: 16 / 9; border-radius: 16px; border: 1px solid #cfd9de; }
.actions { display: flex; justify-content: space-between; margin-top: 12px; }
.actions button { border: 0; background: none; }
`,
      checks: [
        check("row", L("The avatar is a 40px circle to the left, 12px from the content; the post is 480px", "Аватарка — коло 40px ліворуч, за 12px від вмісту; допис 480px"), "width(.ava) = 40", "height(.ava) = 40", "left(.body) - right(.ava) = 12", "width(.post) = 480"),
        check("head", L("Name, handle and time on one line; the handle is cut with \"…\"; the time is at the right edge", "Ім'я, нік і час в одному рядку; нік обрізано «…»; час біля правого краю"), "cy(.name) = cy(.head time)", "sw(.handle) > cw(.handle)", ".handle { text-overflow: ellipsis }", "right(.head time) = right(.body)"),
        check("gray", L("The handle and the time are `#536471`", "Нік і час `#536471`"), ".handle { color: #536471 }", ".head time { color: #536471 }"),
        check("pic", L("The picture: full width of the text column, 16:9, 16px corners, a 1px `#cfd9de` border", "Картинка: на всю ширину колонки тексту, 16:9, кути 16px, рамка 1px `#cfd9de`"), "width(.pic) = width(.body)", "width(.pic) * 9 = height(.pic) * 16", ".pic { border-top-left-radius: 16px; border-top-color: #cfd9de; border-top-width: 1px }"),
        check("actions", L("Four actions spread from edge to edge", "Чотири дії розставлено від краю до краю"), "rows(.actions button) = 1", "left(.actions button:first-child) = left(.body)", "right(.actions button:last-child) = right(.body)"),
      ],
    }),
    cssPractice({
      slug: "clone-player",
      title: L("Practice: A music player bar", "Практика: Панель музичного плеєра"),
      html: `<footer class="player">
  <div class="track"><span class="cover"></span><div><b>Night Hike</b><small>Trail Band</small></div></div>
  <div class="controls"><div class="btns"><button>⏮</button><button class="play">▶</button><button>⏭</button></div><div class="bar"><i style="width: 40%"></i></div></div>
  <div class="volume">🔊</div>
</footer>
`,
      starter: `body { margin: 0; }
* { box-sizing: border-box; }
.cover { background: coral; }
.btns button { border: 0; background: none; color: white; }
`,
      solution: `body { margin: 0; }
* { box-sizing: border-box; }
.player { position: fixed; left: 0; right: 0; bottom: 0; height: 72px; padding: 0 16px; background: #181818; color: white; display: grid; grid-template-columns: 1fr minmax(0, 400px) 1fr; align-items: center; gap: 16px; }
.track { display: flex; align-items: center; gap: 12px; min-width: 0; }
.track small { display: block; color: #b3b3b3; }
.cover { flex: none; width: 48px; height: 48px; border-radius: 4px; background: coral; }
.controls { display: grid; gap: 8px; justify-items: center; }
.btns { display: flex; gap: 16px; align-items: center; }
.btns button { border: 0; background: none; color: white; }
.btns .play { width: 32px; height: 32px; border-radius: 50%; background: white; color: black; }
.bar { width: 100%; height: 4px; border-radius: 2px; background: #4d4d4d; }
.bar i { display: block; height: 100%; border-radius: 2px; background: white; }
.volume { justify-self: end; }
`,
      checks: [
        check("fixed", L("Fixed at the bottom, full width, 72px, `#181818`", "Закріплена внизу, на всю ширину, 72px, `#181818`"), ".player { position: fixed; background-color: #181818 }", "bottom(.player) = vh", "width(.player) = vw", "height(.player) = 72"),
        check("three", L("Track on the left, volume on the right (16px padding), everything vertically centered", "Трек ліворуч, гучність праворуч (padding 16px), усе по центру вертикалі"), "left(.track) = 16", "vw - right(.volume) = 16", "cy(.track) = cy(.player)"),
        check("middle", L("The controls are exactly in the middle of the window", "Керування точно посередині вікна"), "cx(.btns) * 2 = vw", "cx(.bar) * 2 = vw"),
        check("play", L("Play: a white 32px circle with black text", "Відтворення: біле коло 32px із чорним текстом"), "width(.play) = 32", ".play { background-color: white; color: black; border-top-left-radius: ~50%|(1[6-9]|[2-9]\\d)px }"),
        check("bar", L("The progress bar: 4px, under the buttons, 40% filled with white", "Смуга поступу: 4px, під кнопками, на 40% залита білим"), "height(.bar) = 4", "top(.bar) > bottom(.btns)", "width(.bar i) = width(.bar) * 0.4", ".bar i { background-color: white }"),
      ],
    }),
    cssPractice({
      slug: "clone-profile-grid",
      title: L("Practice: A photo profile", "Практика: Фотопрофіль"),
      html: `<main class="profile">
  <header class="head"><span class="photo"></span><ul class="stats"><li><b>120</b> posts</li><li><b>4.5K</b> followers</li><li><b>310</b> following</li></ul></header>
  <div class="grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>
</main>
`,
      starter: `* { box-sizing: border-box; }
body { margin: 0; }
.photo { background: plum; }
.grid i { background: linear-gradient(45deg, teal, gold); }
`,
      solution: `* { box-sizing: border-box; }
body { margin: 0; }
.profile { max-width: 935px; margin: 0 auto; padding: 24px 16px; }
.head { display: flex; align-items: center; gap: 32px; margin-bottom: 32px; }
.photo { background: plum; flex: none; width: 150px; height: 150px; border-radius: 50%; }
.stats { display: flex; gap: 32px; list-style: none; margin: 0; padding: 0; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.grid i { background: linear-gradient(45deg, teal, gold); aspect-ratio: 1; }
@media (max-width: 600px) {
  .photo { width: 80px; height: 80px; }
  .head { gap: 16px; }
  .stats { gap: 12px; font-size: 14px; }
}
`,
      checks: [
        check("center", L("The profile is centered, at most 935px", "Профіль по центру, щонайбільше 935px"), "@1400 width(.profile) = 935", "@1400 cx(.profile) * 2 = vw"),
        check("photo", L("The photo: a 150px circle, the stats to the right of it, in a row", "Фото: коло 150px, статистика праворуч від нього, в ряд"), "width(.photo) = 150", "height(.photo) = 150", "left(.stats) > right(.photo)", "rows(.stats li) = 1", ".stats { list-style-type: none }"),
        check("grid", L("Photos: 3 columns, square, 4px apart", "Фото: 3 колонки, квадратні, проміжок 4px"), "cols(.grid i) = 3", "width(.grid i) = height(.grid i)", "left(.grid i:nth-child(2)) - right(.grid i:nth-child(1)) = 4", "top(.grid i:nth-child(4)) - bottom(.grid i:nth-child(1)) = 4"),
        check("phone", L("400px: the photo is 80px, still three columns, no sideways scrolling", "400px: фото 80px, досі три колонки, без прокрутки вбік"), "@400 width(.photo) = 80", "@400 cols(.grid i) = 3", "@400 sw(html) <= 400"),
      ],
    }),
    cssPractice({
      slug: "clone-dynamics-header",
      title: L("Practice: A Dynamics form header", "Практика: Шапка форми Dynamics"),
      html: `<header class="rec">
  <div class="id"><span class="ico">A</span><div><h1>Contoso Ltd</h1><small>Account</small></div></div>
  <dl class="keys">
    <div><dt>Annual revenue</dt><dd>₴ 12 000 000</dd></div>
    <div><dt>Owner</dt><dd>Olena Koval</dd></div>
    <div><dt>Status</dt><dd>Active</dd></div>
  </dl>
</header>
`,
      starter: `* { box-sizing: border-box; }
body { margin: 0; font: 14px "Segoe UI", sans-serif; }
`,
      solution: `* { box-sizing: border-box; }
body { margin: 0; font: 14px "Segoe UI", sans-serif; }
.rec { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 16px 24px; background: white; border-bottom: 1px solid #e1dfdd; }
.id { display: flex; align-items: center; gap: 12px; }
.id h1 { margin: 0; font-size: 20px; font-weight: 600; }
.id small { color: #605e5c; }
.ico { width: 40px; height: 40px; border-radius: 50%; background: #0f6cbd; color: white; display: grid; place-items: center; font-weight: 600; }
.keys { display: flex; margin: 0; }
.keys > div { padding: 0 16px; border-left: 1px solid #e1dfdd; }
.keys dt { font-size: 12px; color: #605e5c; }
.keys dd { margin: 0; font-weight: 600; }
`,
      checks: [
        check("row", L("800px: the title on the left, the key fields on the right (24px padding)", "800px: назва ліворуч, ключові поля праворуч (padding 24px)"), "left(.ico) = 24", "vw - right(.keys) = 24", "cy(.id) = cy(.keys)"),
        check("icon", L("The icon: white on a `#0f6cbd` 40px circle, the title 20px semibold", "Іконка: біле в колі `#0f6cbd` 40px, назва 20px напівжирна"), "width(.ico) = 40", "height(.ico) = 40", ".ico { background-color: #0f6cbd; color: white }", ".id h1 { font-size: 20px; font-weight: 600 }"),
        check("fields", L("The fields go in columns divided by 1px `#e1dfdd` lines; label 12px `#605e5c` above a semibold value", "Поля стовпчиками, розділеними лініями 1px `#e1dfdd`; підпис 12px `#605e5c` над напівжирним значенням"), "rows(.keys > div) = 1", ".keys > div { border-left-width: 1px; border-left-style: solid; border-left-color: #e1dfdd }", ".keys dt { font-size: 12px; color: #605e5c }", "bottom(.keys dt) <= top(.keys dd)", ".keys dd { font-weight: 600; margin-left: 0 }"),
        check("narrow", L("500px: the fields are under the title", "500px: поля під назвою"), "@500 top(.keys) >= bottom(.id)", "@500 sw(html) <= 500"),
      ],
    }),
    cssPractice({
      slug: "clone-dataset-grid",
      title: L("Practice: A Dynamics view grid", "Практика: Подання Dynamics у вигляді таблиці"),
      html: `<div class="view">
  <table class="grid">
    <thead><tr><th class="c"><input type="checkbox" aria-label="All"></th><th class="n">Account name</th><th>City</th><th>Phone</th><th>Owner</th><th>Created on</th></tr></thead>
    <tbody>
      <tr><td class="c"><input type="checkbox" aria-label="Row"></td><td class="n">Contoso</td><td>Kyiv</td><td>+380 44 000 00 00</td><td>Olena Koval</td><td>01.02.2026</td></tr>
      <tr class="sel"><td class="c"><input type="checkbox" checked aria-label="Row"></td><td class="n">Fabrikam</td><td>Lviv</td><td>+380 32 000 00 00</td><td>Ivan Petrenko</td><td>03.02.2026</td></tr>
      <tr><td class="c"><input type="checkbox" aria-label="Row"></td><td class="n">Adventure Works</td><td>Odesa</td><td>+380 48 000 00 00</td><td>Maria Savchuk</td><td>07.02.2026</td></tr>
    </tbody>
  </table>
</div>
`,
      starter: `.view { width: 420px; height: 120px; border: 1px solid #e1dfdd; font: 14px "Segoe UI", sans-serif; }
.grid { border-collapse: separate; border-spacing: 0; white-space: nowrap; }
th, td { padding: 8px 12px; text-align: left; background: white; }
`,
      solution: `.view { width: 420px; height: 120px; border: 1px solid #e1dfdd; font: 14px "Segoe UI", sans-serif; overflow: auto; }
.grid { border-collapse: separate; border-spacing: 0; white-space: nowrap; }
th, td { padding: 8px 12px; text-align: left; background: white; border-bottom: 1px solid #edebe9; }
thead th { position: sticky; top: 0; z-index: 1; font-weight: 600; }
.c { position: sticky; left: 0; box-sizing: border-box; width: 40px; min-width: 40px; }
.c input { margin: 0; }
.n { position: sticky; left: 40px; }
thead .c, thead .n { z-index: 2; }
tbody tr:hover td { background: #f3f2f1; }
tbody .sel td { background: #cfe4fa; }
`,
      checks: [
        check("scroll", L("The view scrolls both ways inside its frame", "Подання прокручується в обидва боки у своїй рамці"), ".view { overflow-x: auto; overflow-y: auto }", "sw(.view) > cw(.view)", "sh(.view) > ch(.view)"),
        check("head", L("The header sticks to the top", "Шапка прилипає до верху"), "thead th { position: sticky; top: 0px }"),
        check("cols", L("The checkbox column (40px in total) and the name stick to the left one after another", "Стовпець прапорців (разом 40px) і назва прилипають ліворуч один за одним"), ".c { position: sticky; left: 0px }", "width(td.c) = 40", ".n { position: sticky; left: 40px }"),
        check("corner", L("The header's sticky cells are above the others", "Липкі клітинки шапки над іншими"), "thead .n { z-index: >=2 }"),
        check("sel", L("The selected row is `#cfe4fa`, a hovered one `#f3f2f1`", "Обраний рядок `#cfe4fa`, наведений `#f3f2f1`"), ".sel td { background-color: #cfe4fa }", "tbody tr:first-child:hover td { background-color: #f3f2f1 }", "tbody tr:first-child td { background-color: white }"),
      ],
    }),
  ],
};
