import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlListsModule: ModuleDef = {
  slug: "html-lists",
  title: L("Lists", "Списки"),
  slides: [
    lecture("lists-ul-ol", L("Bulleted and numbered lists", "Марковані й нумеровані списки")),
    htmlPractice({
      slug: "recipe-lists",
      title: L("Practice: A recipe", "Практика: Рецепт"),
      starter: `<h1>Pancakes</h1>

<h2>Ingredients</h2>
- 2 eggs
- 300 ml of milk
- 150 g of flour

<h2>Steps</h2>
1. Mix everything
2. Heat the pan
3. Fry on both sides
`,
      solution: `<h1>Pancakes</h1>

<h2>Ingredients</h2>
<ul>
  <li>2 eggs</li>
  <li>300 ml of milk</li>
  <li>150 g of flour</li>
</ul>

<h2>Steps</h2>
<ol>
  <li>Mix everything</li>
  <li>Heat the pan</li>
  <li>Fry on both sides</li>
</ol>
`,
      checks: [
        check("1", L("The ingredients are a `<ul>` of three items", "Інгредієнти — `<ul>` із трьох пунктів"), "3 ul > li", "ul > li ~ /^2 eggs$/i"),
        check("2", L("The steps are an `<ol>` of three items", "Кроки — `<ol>` із трьох пунктів"), "3 ol > li", "ol > li ~ /^mix everything$/i"),
        check("3", L("No typed dashes and numbers in the items", "Немає надрукованих дефісів і номерів"), "6 li", "li !~ /^(-|\\d\\.)/"),
      ],
    }),
    htmlPractice({
      slug: "countdown",
      title: L("Practice: Countdown and numbering", "Практика: Зворотний відлік і нумерація"),
      starter: `<ol>
  <li>Venus</li>
  <li>Saturn</li>
  <li>Earth</li>
</ol>

<ol>
  <li>No running</li>
  <li>No shouting</li>
</ol>
`,
      solution: `<ol reversed>
  <li>Venus</li>
  <li>Saturn</li>
  <li>Earth</li>
</ol>

<ol start="5">
  <li>No running</li>
  <li>No shouting</li>
</ol>
`,
      checks: [
        check("1", L("The planets count down, the order in the code is the same", "Планети рахуються назад, порядок у коді той самий"), "ol[reversed] > li:first-child ~ /venus/i", "ol[reversed] > li:last-child ~ /earth/i"),
        check("2", L("The rules start with 5", "Правила починаються з 5"), "ol[start=\"5\"]:not([reversed]) > li:first-child ~ /no running/i"),
      ],
    }),
    htmlPractice({
      slug: "nested-menu",
      title: L("Practice: A menu with a submenu", "Практика: Меню з підменю"),
      solution: `<ul>
  <li><a href="#">Home</a></li>
  <li>
    <a href="#">Shop</a>
    <ul>
      <li><a href="#">Tents</a></li>
      <li><a href="#">Boots</a></li>
    </ul>
  </li>
  <li><a href="#">Contacts</a></li>
</ul>
`,
      checks: [
        check("1", L("Three items at the top level", "Три пункти на верхньому рівні"), "3 ul:not(li ul) > li"),
        check("2", L("The submenu is inside the `Shop` item", "Підменю всередині пункту `Shop`"), "2 li > ul > li", "li:has(> ul) > a ~ /^shop$/i"),
        check("3", L("Five links: `Home`, `Shop`, `Tents`, `Boots`, `Contacts`", "П'ять посилань: `Home`, `Shop`, `Tents`, `Boots`, `Contacts`"), "5 li > a[href]", "a ~ /^home$/i", "li li > a ~ /^tents$/i", "li li > a ~ /^boots$/i", "a ~ /^contacts$/i"),
      ],
    }),
    htmlPractice({
      slug: "list-fix",
      title: L("Practice: A broken list", "Практика: Зламаний список"),
      starter: `<ul>
  <h2>Pets</h2>
  <li>Cats</li>
  <li>Dogs</li>
  <ul>
    <li>Corgi</li>
    <li>Husky</li>
  </ul>
  <div>Parrots</div>
</ul>
`,
      solution: `<h2>Pets</h2>
<ul>
  <li>Cats</li>
  <li>Dogs
    <ul>
      <li>Corgi</li>
      <li>Husky</li>
    </ul>
  </li>
  <li>Parrots</li>
</ul>
`,
      checks: [
        check("1", L("The heading is before the list", "Заголовок перед списком"), "h2 >> ul", "! ul h2"),
        check("2", L("Three pets on the top level", "Три тварини на верхньому рівні"), "3 h2 + ul > li", "h2 + ul > li ~ /^parrots$/i"),
        check("3", L("The breeds are inside `Dogs`", "Породи всередині `Dogs`"), "2 li > ul > li", "li:has(ul) ~ /^dogs/i"),
      ],
    }),
    lecture("description-lists", L("Description lists", "Списки описів")),
    htmlPractice({
      slug: "product-specs",
      title: L("Practice: Specifications", "Практика: Характеристики товару"),
      starter: `Weight: 900 g
People: 2
Colors: green, orange
`,
      solution: `<dl>
  <div>
    <dt>Weight</dt>
    <dd>900 g</dd>
  </div>
  <div>
    <dt>People</dt>
    <dd>2</dd>
  </div>
  <div>
    <dt>Colors</dt>
    <dd>green</dd>
    <dd>orange</dd>
  </div>
</dl>
`,
      checks: [
        check("1", L("Three pairs in a `<dl>`, each in a `<div>`", "Три пари в `<dl>`, кожна в `<div>`"), "3 dl > div > dt:first-child"),
        check("2", L("The terms: `Weight`, `People`, `Colors`, without colons", "Терміни: `Weight`, `People`, `Colors`, без двокрапок"), "dt ~ /^weight$/i", "dt ~ /^people$/i", "dt ~ /^colors$/i"),
        check("3", L("`Colors` has two descriptions", "`Colors` має два описи"), "2 dl > div:last-child > dd", "dd ~ /^green$/i", "dd ~ /^orange$/i"),
      ],
    }),
    htmlPractice({
      slug: "list-choose",
      title: L("Practice: Choose the right list", "Практика: Виберіть правильний список"),
      starter: `<h2>Winners</h2>
Olena, Ivan, Maria

<h2>Glossary</h2>
Orbit - the path of a planet. Comet - a ball of ice and dust.

<h2>First aid kit</h2>
Bandage, plaster, aspirin
`,
      solution: `<h2>Winners</h2>
<ol>
  <li>Olena</li>
  <li>Ivan</li>
  <li>Maria</li>
</ol>

<h2>Glossary</h2>
<dl>
  <dt>Orbit</dt>
  <dd>the path of a planet</dd>
  <dt>Comet</dt>
  <dd>a ball of ice and dust</dd>
</dl>

<h2>First aid kit</h2>
<ul>
  <li>Bandage</li>
  <li>plaster</li>
  <li>aspirin</li>
</ul>
`,
      checks: [
        check("1", L("The winners have places: 1, 2, 3", "Переможці мають місця: 1, 2, 3"), "3 ol > li", "ol > li ~ /^olena$/i"),
        check("2", L("The glossary is made of terms and descriptions", "Словничок — із термінів та описів"), "2 dl dt", "2 dl dd", "dt ~ /^orbit$/i"),
        check("3", L("The first aid kit has no order", "Аптечка не має порядку"), "3 ul > li", "ul > li ~ /^bandage$/i"),
      ],
    }),
    quiz("lists-quiz", L("Quiz: Lists", "Квіз: Списки"), [
      q(
        "1",
        L("Which tag is right for a list of steps?", "Який тег підходить для списку кроків?"),
        [
          L("`<ul>`", "`<ul>`"),
          L("`<dl>`", "`<dl>`"),
          L("`<steps>`", "`<steps>`"),
          L("`<ol>`", "`<ol>`"),
        ],
        "d",
      ),
      q(
        "2",
        L("What may be directly inside `<ul>`?", "Що може бути безпосередньо в `<ul>`?"),
        [
          L("`<h3>`", "`<h3>`"),
          L("`<div>`", "`<div>`"),
          L("`<a>`", "`<a>`"),
          L("`<li>`", "`<li>`"),
        ],
        "d",
      ),
      q(
        "3",
        L("Where does a nested list go?", "Куди кладуть вкладений список?"),
        [
          L("After `</ul>`", "Після `</ul>`"),
          L("Between two `<li>`", "Між двома `<li>`"),
          L("Into a separate `<div>` in the `<ul>`", "В окремий `<div>` в `<ul>`"),
          L("Inside an `<li>`", "Усередину `<li>`"),
        ],
        "d",
      ),
      q(
        "4",
        L("What numbers will the items have?\n\n```html\n<ol start=\"3\">\n  <li>A</li>\n  <li value=\"10\">B</li>\n  <li>C</li>\n</ol>\n```", "Які номери матимуть пункти?\n\n```html\n<ol start=\"3\">\n  <li>A</li>\n  <li value=\"10\">B</li>\n  <li>C</li>\n</ol>\n```"),
        [
          L("3, 10, 11", "3, 10, 11"),
          L("1, 10, 3", "1, 10, 3"),
          L("3, 10, 5", "3, 10, 5"),
          L("3, 4, 5", "3, 4, 5"),
        ],
        "a",
      ),
      q(
        "5",
        L("A menu has no bullets in the design. Is it still a list?", "У макеті меню немає маркерів. Чи це список?"),
        [
          L("Yes: the bullets are removed in CSS", "Так: маркери прибирають у CSS"),
          L("No, take several `<a>` in a `<div>`", "Ні, беремо кілька `<a>` у `<div>`"),
          L("Only on phones", "Лише на телефоні"),
          L("No, take a table", "Ні, беремо таблицю"),
        ],
        "a",
      ),
      q(
        "6",
        L("Which wrapper is allowed inside `<dl>`?", "Яку обгортку дозволено в `<dl>`?"),
        [
          L("`<li>`", "`<li>`"),
          L("`<section>`", "`<section>`"),
          L("`<div>`", "`<div>`"),
          L("`<p>`", "`<p>`"),
        ],
        "c",
      ),
      q(
        "7",
        L("“Status: Active. Owner: Olena. Created: May 5.” Which markup is the best?", "«Status: Active. Owner: Olena. Created: May 5.» Яка розмітка найкраща?"),
        [
          L("Three `<h4>`", "Три `<h4>`"),
          L("`<dl>` with three pairs", "`<dl>` із трьома парами"),
          L("`<ol>` with three items", "`<ol>` із трьох пунктів"),
          L("One `<p>` with `<br>`", "Один `<p>` із `<br>`"),
        ],
        "b",
      ),
    ]),
  ],
};
