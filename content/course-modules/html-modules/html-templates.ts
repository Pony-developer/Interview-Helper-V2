import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlTemplatesModule: ModuleDef = {
  slug: "html-templates",
  title: L("Templates and components", "Шаблони й компоненти"),
  slides: [
    lecture("template-slot", L("template, slot and data attributes", "template, slot і data-атрибути")),
    htmlPractice({
      slug: "template-row",
      title: L("Practice: A blank for a row", "Практика: Заготовка рядка"),
      starter: `<table>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">Price</th><th scope="col">Actions</th></tr>
  </thead>
</table>
`,
      solution: `<table>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">Price</th><th scope="col">Actions</th></tr>
  </thead>
  <tbody id="rows"></tbody>
</table>

<template id="row">
  <tr>
    <td class="name"></td>
    <td class="price"></td>
    <td><button type="button" data-action="delete">Delete</button></td>
  </tr>
</template>
`,
      checks: [
        check("1", L("The blank is in `<template id=\"row\">`", "Заготовка — в `<template id=\"row\">`"), "template#row"),
        check("2", L("It has a row with three cells", "У ній рядок із трьох клітинок"), "tr > td.name + td.price + td"),
        check("3", L("The third one has a button with `data-action`", "У третій — кнопка з `data-action`"), "td:nth-child(3) > button[data-action=delete] ~ /^delete$/i"),
        check("4", L("The table's body is empty", "Тіло таблиці порожнє"), "table tbody#rows:empty"),
      ],
    }),
    htmlPractice({
      slug: "slots-card",
      title: L("Practice: A card with slots", "Практика: Картка зі слотами"),
      starter: `<product-card>

</product-card>
`,
      solution: `<product-card>
  <template shadowrootmode="open">
    <h3><slot name="title">No name</slot></h3>
    <slot></slot>
  </template>
  <span slot="title">Tent Nova</span>
  <p>For two people</p>
</product-card>
`,
      checks: [
        check("1", L("A declarative shadow tree", "Декларативне тіньове дерево"), "product-card > template[shadowrootmode=open]"),
        check("2", L("A heading with the slot `title` and a default text", "Заголовок зі слотом `title` і типовим текстом"), "h3 > slot[name=title] ~ /^no name$/i"),
        check("3", L("A nameless slot for the rest", "Безіменний слот для решти"), "slot:not([name])"),
        check("4", L("The title goes to its slot, the paragraph to the nameless one", "Назва йде у свій слот, абзац — у безіменний"), "product-card > [slot=title] ~ /^tent nova$/i", "product-card > p:not([slot]) ~ /for two people/i"),
      ],
    }),
    htmlPractice({
      slug: "data-cards",
      title: L("Practice: Data for a script", "Практика: Дані для скрипту"),
      starter: `<article>
  <h3>Tent</h3>
  <p>$149</p>
  <button type="button">Add to cart</button>
</article>
<article>
  <h3>Boots</h3>
  <p>$89</p>
  <button type="button">Add to cart</button>
</article>
`,
      solution: `<article data-id="1" data-category="camping" data-price="149">
  <h3>Tent</h3>
  <p>$149</p>
  <button type="button" data-action="add">Add to cart</button>
</article>
<article data-id="2" data-category="shoes" data-price="89">
  <h3>Boots</h3>
  <p>$89</p>
  <button type="button" data-action="add">Add to cart</button>
</article>
`,
      checks: [
        check("1", L("The tent: id 1, `camping`, 149", "Намет: id 1, `camping`, 149"), "article[data-id=\"1\"][data-category=camping][data-price=\"149\"] > h3 ~ /tent/i"),
        check("2", L("The boots: id 2, `shoes`, 89", "Черевики: id 2, `shoes`, 89"), "article[data-id=\"2\"][data-category=shoes][data-price=\"89\"] > h3 ~ /boots/i"),
        check("3", L("Both buttons have `data-action=\"add\"`", "Обидві кнопки мають `data-action=\"add\"`"), "2 button[data-action=add]"),
      ],
    }),
    quiz("templates-quiz", L("Quiz: Templates and components", "Квіз: Шаблони й компоненти"), [
      q(
        "1",
        L("What does the browser do with `<template>`?", "Що браузер робить із `<template>`?"),
        [
          L("Sends it to the server", "Надсилає на сервер"),
          L("Parses it but doesn't show it", "Розбирає, але не показує"),
          L("Shows it once", "Показує раз"),
          L("Ignores it completely", "Цілком ігнорує"),
        ],
        "b",
      ),
      q(
        "2",
        L("Which name suits your own element?", "Яка назва годиться для власного елемента?"),
        [
          L("`<usercard>`", "`<usercard>`"),
          L("`<user_card>`", "`<user_card>`"),
          L("`<UserCard>`", "`<UserCard>`"),
          L("`<user-card>`", "`<user-card>`"),
        ],
        "d",
      ),
      q(
        "3",
        L("How do you read `data-user-id` in JavaScript?", "Як прочитати `data-user-id` в JavaScript?"),
        [
          L("`el.userId`", "`el.userId`"),
          L("`el.dataset.userId`", "`el.dataset.userId`"),
          L("`el.dataset[\"user-id\"]`", "`el.dataset[\"user-id\"]`"),
          L("`el.data.user-id`", "`el.data.user-id`"),
        ],
        "b",
      ),
      q(
        "4",
        L("What is the text inside `<slot>`?", "Що таке текст усередині `<slot>`?"),
        [
          L("The default content", "Типовий вміст"),
          L("A mistake", "Помилка"),
          L("A comment", "Коментар"),
          L("The name of the slot", "Назва слота"),
        ],
        "a",
        L("The default, if nothing was put into the slot", "Типовий, якщо у слот нічого не поклали"),
      ),
      q(
        "5",
        L("Do the page's styles get into the shadow tree?", "Чи потрапляють стилі сторінки в тіньове дерево?"),
        [
          L("Only with `!important`", "Лише з `!important`"),
          L("Only from `<style>`", "Лише з `<style>`"),
          L("Yes, all", "Так, усі"),
          L("Only inherited ones", "Лише успадковані"),
        ],
        "d",
        L("No, except inherited properties and variables", "Ні, крім успадкованих властивостей і змінних"),
      ),
    ]),
  ],
};
