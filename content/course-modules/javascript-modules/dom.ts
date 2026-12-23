import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const domModule: ModuleDef = {
  slug: "dom",
  title: L("The DOM", "DOM"),
  slides: [
    lecture("dom-tree", L("The page as a tree", "Сторінка як дерево")),
    lecture("dom-changes", L("Creating, inserting, measuring", "Створення, вставка, вимірювання")),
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
  ],
};
