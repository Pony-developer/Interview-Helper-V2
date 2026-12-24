import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const domModule: ModuleDef = {
  slug: "dom",
  title: L("The DOM", "DOM"),
  slides: [
    lecture("dom-tree", L("The page as a tree", "Сторінка як дерево")),
    lecture("dom-changes", L("Creating, inserting, measuring", "Створення, вставка, вимірювання")),
    lecture("element-geometry", L("Sizes, scrolling and coordinates", "Розміри, прокручування й координати")),
    lecture("selection-range", L("Selection and Range", "Виділення тексту: Selection і Range")),
    jsPractice({
      slug: "virtual-dom",
      title: L("Practice: A tiny virtual DOM", "Практика: Маленький віртуальний DOM"),
      starter: `function h(tag, props, ...children) {
  return { tag, props, children };
}

function render(node) {
  return "";
}

const Item = ({ label, children }) => h("li", { className: "item" }, label, children);
const tree = h("ul", { id: "list", hidden: false, onclick: () => {} },
  ["tea", "bun & jam"].map((x) => h(Item, { label: x })),
  false && h("li", null, "never"),
  h(Item, { label: "<3 " }, h("b", null, 42)),
);
console.log(render(tree));
console.log(render(h("input", { disabled: true, value: 'say "hi"', title: null })));
`,
      solution: `function h(tag, props, ...children) {
  const kids = children.flat(Infinity).filter((c) => c != null && typeof c !== "boolean");
  return { tag, props: props ?? {}, children: kids };
}

function render(node) {
  if (node == null || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(render).join("");
  if (typeof node !== "object") {
    return String(node).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }
  const { tag, props, children } = node;
  if (typeof tag === "function") return render(tag({ ...props, children }));

  let attrs = "";
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith("on") || value === false || value == null) continue;
    const key = name === "className" ? "class" : name;
    attrs += value === true ? \` \${key}\` : \` \${key}="\${String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")}"\`;
  }
  if (["br", "img", "input"].includes(tag)) return \`<\${tag}\${attrs}>\`;
  return \`<\${tag}\${attrs}>\${children.map(render).join("")}</\${tag}>\`;
}

const Item = ({ label, children }) => h("li", { className: "item" }, label, children);
const tree = h("ul", { id: "list", hidden: false, onclick: () => {} },
  ["tea", "bun & jam"].map((x) => h(Item, { label: x })),
  false && h("li", null, "never"),
  h(Item, { label: "<3 " }, h("b", null, 42)),
);
console.log(render(tree));
console.log(render(h("input", { disabled: true, value: 'say "hi"', title: null })));
`,
      expectedOutput: "<ul id=\"list\"><li class=\"item\">tea</li><li class=\"item\">bun &amp; jam</li><li class=\"item\">&lt;3 <b>42</b></li></ul>\n<input disabled value=\"say &quot;hi&quot;\">\n",
    }),
    quiz("dom-quiz", L("Quiz: The DOM", "Квіз: DOM"), [
      q(
        "static-live",
        L("What does `querySelectorAll` return?", "Що повертає `querySelectorAll`?"),
        [
          L("A static list", "Статичний список"),
          L("A live collection", "Живу колекцію"),
          L("The first matching element", "Перший відповідний елемент"),
          L("An ordinary array", "Звичайний масив"),
        ],
        "a",
        L("A static list that doesn't follow later changes", "Статичний список, який не стежить за подальшими змінами"),
      ),
      q(
        "text-vs-html",
        L("User text has to be shown on a page. What should you use?", "Треба показати на сторінці текст користувача. Що взяти?"),
        [
          L("`el.textContent = text`", "`el.textContent = text`"),
          L("`el.innerHTML = text`", "`el.innerHTML = text`"),
          L("`el.outerHTML = text`", "`el.outerHTML = text`"),
          L("`document.write(text)`", "`document.write(text)`"),
        ],
        "a",
      ),
      q(
        "move",
        L("What happens if you `append` an element that is already on the page to another parent?", "Що станеться, якщо через `append` додати елемент, який уже є на сторінці, до іншого батька?"),
        [
          L("It appears in both places", "Він з'явиться в обох місцях"),
          L("Nothing happens", "Нічого не станеться"),
          L("It moves to the new place", "Він переміститься на нове місце"),
          L("An error", "Помилка"),
        ],
        "c",
      ),
      q(
        "defer",
        L("How does `<script defer>` differ from `<script async>`?", "Чим `<script defer>` відрізняється від `<script async>`?"),
        [
          L("They are the same", "Нічим"),
          L("`defer` blocks the parsing of HTML", "`defer` блокує розбір HTML"),
          L("`defer` keeps the order", "`defer` зберігає порядок"),
          L("`async` keeps the order, `defer` doesn't", "`async` зберігає порядок, `defer` — ні"),
        ],
        "c",
        L("`defer` waits for the HTML and keeps the order; `async` runs as soon as it loads", "`defer` чекає на HTML і зберігає порядок; `async` виконується, щойно завантажиться"),
      ),
      q(
        "attr-prop",
        L("A user typed into `<input value=\"old\">`. How do you get the new text?", "Користувач ввів текст у `<input value=\"old\">`. Як отримати новий текст?"),
        [
          L("`input.innerHTML`", "`input.innerHTML`"),
          L("`input.getAttribute(\"value\")`", "`input.getAttribute(\"value\")`"),
          L("`input.value`", "`input.value`"),
          L("`input.textContent`", "`input.textContent`"),
        ],
        "c",
      ),
      q(
        "observer",
        L("What is the best way to load pictures when they come into view?", "Як найкраще завантажувати картинки, коли вони з'являються на екрані?"),
        [
          L("`setInterval` every 100 ms", "`setInterval` кожні 100 мс"),
          L("`MutationObserver`", "`MutationObserver`"),
          L("`IntersectionObserver`", "`IntersectionObserver`"),
          L("A `scroll` listener measuring every picture", "Обробник `scroll`, що вимірює кожну картинку"),
        ],
        "c",
      ),
      q(
        "cheap-anim",
        L("Which properties are cheap to animate?", "Які властивості дешево анімувати?"),
        [
          L("`width`", "`width`"),
          L("`top`", "`top`"),
          L("`opacity`", "`opacity`"),
          L("`transform`", "`transform`"),
        ],
        ["c","d"],
      ),
    ]),
    quiz("dom-geometry-quiz", L("Quiz: Sizes, coordinates and selection", "Квіз: Розміри, координати та виділення"), [
      q(
        "client-offset",
        L("What does `offsetWidth` include that `clientWidth` doesn't?", "Що входить в `offsetWidth`, але не входить у `clientWidth`?"),
        [
          L("The outer margin", "Зовнішній відступ"),
          L("The inner padding", "Внутрішній відступ"),
          L("The border and the scrollbar", "Рамка та смуга прокручування"),
          L("The invisible scrolled part", "Невидима прокручена частина"),
        ],
        "c",
      ),
      q(
        "bottom-check",
        L("How many pixels are left to scroll to the bottom of `el`?", "Скільки пікселів лишилося прокрутити до низу `el`?"),
        [
          L("`scrollHeight - scrollTop - clientHeight`", "`scrollHeight - scrollTop - clientHeight`"),
          L("`scrollHeight - scrollTop`", "`scrollHeight - scrollTop`"),
          L("`offsetHeight - clientHeight - scrollTop`", "`offsetHeight - clientHeight - scrollTop`"),
          L("`clientHeight - scrollTop`", "`clientHeight - scrollTop`"),
        ],
        "a",
        L("The full height minus what is above and what is visible", "Повна висота мінус те, що вгорі, і те, що видно"),
      ),
      q(
        "rect-scroll",
        L("The page is scrolled down by 100 px. What happens to `getBoundingClientRect().top` of an ordinary element?", "Сторінку прокрутили вниз на 100 px. Що станеться з `getBoundingClientRect().top` звичайного елемента?"),
        [
          L("It doesn't change", "Не зміниться"),
          L("It grows by 100", "Зросте на 100"),
          L("It becomes 0", "Стане 0"),
          L("It decreases by 100", "Зменшиться на 100"),
        ],
        "d",
        L("These coordinates are relative to the window", "Ці координати відносні до вікна"),
      ),
      q(
        "range-offset",
        L("What does the offset `2` mean when a Range starts in an **element** node?", "Що означає зсув `2`, коли початок Range — вузол-**елемент**?"),
        [
          L("The second character of its text", "Другий символ його тексту"),
          L("The point after its first two child nodes", "Місце після двох перших дочірніх вузлів"),
          L("Two pixels from the left edge", "Два пікселі від лівого краю"),
          L("The second line of its text", "Другий рядок його тексту"),
        ],
        "b",
        L("In a text node the offset counts characters, in an element child nodes", "У текстовому вузлі зсув рахує символи, в елементі — дочірні вузли"),
      ),
    ]),
  ],
};
