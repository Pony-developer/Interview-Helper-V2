import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlCleanCodeModule: ModuleDef = {
  slug: "html-clean-code",
  title: L("Clean markup", "Чиста розмітка"),
  slides: [
    lecture("clean-html", L("Style and validators", "Стиль і валідатори")),
    htmlPractice({
      slug: "obsolete-tags",
      title: L("Practice: Greetings from 1999", "Практика: Вітання з 1999-го"),
      starter: `<center><font size="7" color="red">My page</font></center>
<marquee>Welcome!</marquee>
<p align="center">I work at <acronym title="National Aeronautics and Space Administration">NASA</acronym>.</p>
<p>Price: <strike>$199</strike> $149</p>
<p>Run <tt>npm start</tt>.</p>
<a name="news"></a>
<big>News</big>
`,
      solution: `<h1>My page</h1>
<p>Welcome!</p>
<p>I work at <abbr title="National Aeronautics and Space Administration">NASA</abbr>.</p>
<p>Price: <s>$199</s> $149</p>
<p>Run <code>npm start</code>.</p>
<h2 id="news">News</h2>
`,
      checks: [
        check("1", L("No obsolete tags and attributes", "Немає застарілих тегів та атрибутів"), "! center, font, marquee, acronym, strike, tt, big, [align], [color], a[name]", "p"),
        check("2", L("A real heading `My page`", "Справжній заголовок `My page`"), "h1 ~ /^my page$/i"),
        check("3", L("The abbreviation, the old price and the code", "Абревіатура, стара ціна й код"), "abbr[title] ~ /^nasa$/i", ":is(s, del) ~ /^\\$199$/", "code ~ /^npm start$/i"),
        check("4", L("The heading of the news can be linked to", "На заголовок новин можна послатися"), "#news ~ /news/i", "h2 ~ /^news$/i"),
      ],
    }),
    htmlPractice({
      slug: "div-soup",
      title: L("Practice: Div soup", "Практика: Суп із div"),
      starter: `<div class="card">
  <div class="card-inner">
    <div class="image"><div class="image-inner"><img src="tent.jpg"></div></div>
    <div class="text">
      <div class="title">Tent Nova</div>
      <div class="list">
        <div class="item">900 g</div>
        <div class="item">2 people</div>
      </div>
      <div class="description">The lightest one.</div>
      <div class="button">Buy</div>
    </div>
  </div>
</div>
`,
      solution: `<article class="card">
  <img src="tent.jpg" alt="">
  <h3>Tent Nova</h3>
  <ul>
    <li>900 g</li>
    <li>2 people</li>
  </ul>
  <p>The lightest one.</p>
  <button type="button">Buy</button>
</article>
`,
      checks: [
        check("1", L("Not a single `div`, a single class", "Жодного `div`, єдиний клас"), "! div", "1 [class]", "article.card"),
        check("2", L("A heading and a picture with `alt`", "Заголовок і картинка з `alt`"), "article > h3 ~ /^tent nova$/i", "article > img[src=\"tent.jpg\"][alt]"),
        check("3", L("A list of two items and a paragraph", "Список із двох пунктів та абзац"), "2 article > ul > li", "article > p ~ /the lightest one/i"),
        check("4", L("A real button", "Справжня кнопка"), "article > button ~ /^buy$/i"),
      ],
    }),
    htmlPractice({
      slug: "naming",
      title: L("Practice: Names and attributes", "Практика: Назви й атрибути"),
      starter: `<P CLASS=big-red STYLE='color: red'>$149</P>
<INPUT TYPE=checkbox NAME='gift' ID=gift CHECKED='checked' DISABLED='true'>
<LABEL FOR=gift>Gift</LABEL>
`,
      solution: `<p class="price">$149</p>
<input type="checkbox" name="gift" id="gift" checked disabled>
<label for="gift">Gift</label>
`,
      checks: [
        check("1", L("Tags and attributes are in lowercase", "Теги й атрибути — малими літерами"), "source !/<\\/?[A-Z]/", "source !/\\s[A-Z]+=/", "p"),
        check("2", L("All the values are in double quotes", "Усі значення — у подвійних лапках"), "source !/=[^\"\\s]/", "input[name=gift]"),
        check("3", L("Boolean attributes without values", "Логічні атрибути без значень"), "input[checked=\"\"][disabled=\"\"]"),
        check("4", L("The class `price`, no inline styles", "Клас `price`, без вбудованих стилів"), "p.price:not(.big-red)", "! [style]"),
      ],
    }),
    quiz("clean-quiz", L("Quiz: Clean markup", "Квіз: Чиста розмітка"), [
      q(
        "1",
        L("Which class name is better?", "Яка назва класу краща?"),
        [
          L("`div3`", "`div3`"),
          L("`text-20px-bold`", "`text-20px-bold`"),
          L("`error`", "`error`"),
          L("`red`", "`red`"),
        ],
        "c",
      ),
      q(
        "2",
        L("What replaces `<center>`?", "Чим замінити `<center>`?"),
        [
          L("`<middle>`", "`<middle>`"),
          L("`<div center>`", "`<div center>`"),
          L("CSS", "CSS"),
          L("`align=\"center\"`", "`align=\"center\"`"),
        ],
        "c",
      ),
      q(
        "3",
        L("What does the W3C validator check?", "Що перевіряє валідатор W3C?"),
        [
          L("That the facts are true", "Чи правдиві факти"),
          L("That the page is beautiful", "Чи гарна сторінка"),
          L("That the page is fast", "Чи швидка сторінка"),
          L("That the markup follows the standard", "Чи відповідає розмітка стандарту"),
        ],
        "d",
      ),
      q(
        "4",
        L("What do you do with `type=\"text/javascript\"` on a script?", "Що робити з `type=\"text/javascript\"` у скрипту?"),
        [
          L("Remove: it's the default", "Прибрати: це типове значення"),
          L("Replace it with `type=\"js\"`", "Замінити на `type=\"js\"`"),
          L("Replace it with `language`", "Замінити на `language`"),
          L("It's obligatory, leave it", "Обов'язковий, лишити"),
        ],
        "a",
      ),
      q(
        "5",
        L("A page without CSS is an incomprehensible heap of text. What does that say?", "Сторінка без CSS — незрозуміла купа тексту. Про що це каже?"),
        [
          L("There's too much CSS", "Забагато CSS"),
          L("The browser is old", "Браузер старий"),
          L("The semantics is poor", "Бракує семантики"),
          L("That's normal", "Це нормально"),
        ],
        "c",
        L("There's little semantics in the markup", "У розмітці бракує семантики"),
      ),
    ]),
  ],
};
