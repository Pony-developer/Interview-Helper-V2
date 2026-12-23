import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlChoicesModule: ModuleDef = {
  slug: "html-choices",
  title: L("Choices and groups", "Вибір і групи"),
  slides: [
    lecture("radio-checkbox-select", L("Radios, checkboxes and lists", "Радіокнопки, прапорці та списки")),
    htmlPractice({
      slug: "radio-plan",
      title: L("Practice: Choose a plan", "Практика: Вибір тарифу"),
      starter: `<form>

</form>
`,
      solution: `<form>
  <fieldset>
    <legend>Plan</legend>
    <label><input type="radio" name="plan" value="free"> Free</label>
    <label><input type="radio" name="plan" value="pro" checked> Pro</label>
    <label><input type="radio" name="plan" value="team"> Team</label>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("A group with the name `Plan`", "Група з назвою `Plan`"), "fieldset > legend:first-child ~ /^plan$/i"),
        check("2", L("Three radios of one group with different values", "Три радіокнопки однієї групи з різними значеннями"), "3 fieldset input[type=radio][name=plan][value]", "[value=free]", "[value=team]"),
        check("3", L("The form sends `plan=pro`", "Форма надсилає `plan=pro`"), "sends(form, plan=pro)"),
        check("4", L("Every option has a label", "Кожен варіант має підпис"), "labels(input[type=radio])", "name(input[value=pro]) ~ /^pro$/i"),
      ],
    }),
    htmlPractice({
      slug: "checkbox-toppings",
      title: L("Practice: Toppings", "Практика: Начинка"),
      starter: `<form>

  <button>Order</button>
</form>
`,
      solution: `<form>
  <fieldset>
    <legend>Toppings</legend>
    <label><input type="checkbox" name="topping" value="cheese" checked> Cheese</label>
    <label><input type="checkbox" name="topping" value="olives"> Olives</label>
    <label><input type="checkbox" name="topping" value="ham" checked> Ham</label>
  </fieldset>
  <label><input type="checkbox" name="terms" value="yes" required> I agree to the terms</label>
  <button>Order</button>
</form>
`,
      checks: [
        check("1", L("A group `Toppings` with three checkboxes", "Група `Toppings` із трьома прапорцями"), "fieldset > legend ~ /^toppings$/i", "3 fieldset input[type=checkbox][name=topping]"),
        check("2", L("The form sends `topping=cheese&topping=ham`", "Форма надсилає `topping=cheese&topping=ham`"), "sends(form, topping=cheese&topping=ham)"),
        check("3", L("The agreement is required and not chosen", "Згода обов'язкова й не вибрана"), "input[type=checkbox][name=terms][required]:not([checked])"),
        check("4", L("All have labels", "Усі мають підписи"), "labels(input)", "name([name=terms]) ~ /i agree to the terms/i"),
      ],
    }),
    htmlPractice({
      slug: "select-optgroup",
      title: L("Practice: A list of cities", "Практика: Список міст"),
      starter: `<form>
  <label for="city">City</label>

</form>
`,
      solution: `<form>
  <label for="city">City</label>
  <select id="city" name="city" required>
    <option value="">Choose a city</option>
    <optgroup label="Ukraine">
      <option value="kyiv">Kyiv</option>
      <option value="lviv">Lviv</option>
    </optgroup>
    <optgroup label="Poland">
      <option value="warsaw">Warsaw</option>
      <option value="krakow" disabled>Krakow</option>
    </optgroup>
  </select>
</form>
`,
      checks: [
        check("1", L("A required list with the label `City`", "Обов'язковий список із підписом `City`"), "select[name=city][required]", "name(select) ~ /^city$/i"),
        check("2", L("First is an option with an empty value", "Першим — варіант із порожнім значенням"), "select > option:first-child[value=\"\"] ~ /choose a city/i"),
        check("3", L("Two groups with two cities in each", "Дві групи по два міста"), "optgroup[label=Ukraine] > option[value=kyiv]", "optgroup[label=Ukraine] > option[value=lviv]", "optgroup[label=Poland] > option[value=warsaw]"),
        check("4", L("`Krakow` can't be chosen", "`Krakow` не можна вибрати"), "optgroup > option[value=krakow][disabled]"),
      ],
    }),
    htmlPractice({
      slug: "datalist-hints",
      title: L("Practice: A field with hints", "Практика: Поле з підказками"),
      starter: `<label for="browser">Browser</label>
<input id="browser" name="browser">
`,
      solution: `<label for="browser">Browser</label>
<input id="browser" name="browser" list="browsers">
<datalist id="browsers">
  <option value="Chrome"></option>
  <option value="Firefox"></option>
  <option value="Safari"></option>
</datalist>
`,
      checks: [
        check("1", L("A list of three hints", "Список із трьох підказок"), "3 datalist > option"),
        check("2", L("`Chrome`, `Firefox`, `Safari`", "`Chrome`, `Firefox`, `Safari`"), "datalist > option:is([value=Chrome], [value=Firefox], [value=Safari]) + option:is([value=Chrome], [value=Firefox], [value=Safari]) + option:is([value=Chrome], [value=Firefox], [value=Safari])"),
        check("3", L("The field is connected to the list", "Поле пов'язане зі списком"), "input#browser[list]", "refs(input#browser, list)"),
      ],
    }),
    htmlPractice({
      slug: "fieldset-disabled",
      title: L("Practice: Switch off a group", "Практика: Вимкніть групу"),
      starter: `<form>
  <label><input type="radio" name="how" value="pickup" checked> Pickup</label>
  <label><input type="radio" name="how" value="courier"> Courier</label>

  <label>Street <input name="street"></label>
  <label>House <input name="house"></label>
</form>
`,
      solution: `<form>
  <label><input type="radio" name="how" value="pickup" checked> Pickup</label>
  <label><input type="radio" name="how" value="courier"> Courier</label>

  <fieldset disabled>
    <legend>Delivery address</legend>
    <label>Street <input name="street"></label>
    <label>House <input name="house"></label>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("The address is a group with the name `Delivery address`", "Адреса — група з назвою `Delivery address`"), "fieldset > legend:first-child ~ /^delivery address$/i", "2 fieldset input"),
        check("2", L("The whole group is switched off by one attribute", "Усю групу вимкнено одним атрибутом"), "fieldset[disabled]", "! input[disabled]"),
        check("3", L("The form sends only `how=pickup`", "Форма надсилає лише `how=pickup`"), "sends(form, how=pickup)"),
      ],
    }),
    quiz("choices-quiz", L("Quiz: Choices and groups", "Квіз: Вибір і групи"), [
      q(
        "1",
        L("What makes radios one group?", "Що робить радіокнопки однією групою?"),
        [
          L("A common `<div>`", "Спільний `<div>`"),
          L("The same `id`", "Однаковий `id`"),
          L("`<fieldset>`", "`<fieldset>`"),
          L("The same `name`", "Однаковий `name`"),
        ],
        "d",
      ),
      q(
        "2",
        L("What does an unchecked checkbox send?", "Що надсилає невибраний прапорець?"),
        [
          L("Nothing", "Нічого"),
          L("An empty value", "Порожнє значення"),
          L("`false`", "`false`"),
          L("`off`", "`off`"),
        ],
        "a",
      ),
      q(
        "3",
        L("What will be sent?\n\n```html\n<input type=\"checkbox\" name=\"news\" checked>\n```", "Що буде надіслано?\n\n```html\n<input type=\"checkbox\" name=\"news\" checked>\n```"),
        [
          L("`news`", "`news`"),
          L("`news=checked`", "`news=checked`"),
          L("`news=on`", "`news=on`"),
          L("`news=true`", "`news=true`"),
        ],
        "c",
      ),
      q(
        "4",
        L("One of 60 countries. What do you take?", "Одна з 60 країн. Що візьмете?"),
        [
          L("60 checkboxes", "60 прапорців"),
          L("`<select>`", "`<select>`"),
          L("60 radios", "60 радіокнопок"),
          L("A slider", "Повзунок"),
        ],
        "b",
        L("`<select>` (or a field with hints)", "`<select>` (або поле з підказками)"),
      ),
      q(
        "5",
        L("How does `<datalist>` differ from `<select>`?", "Чим `<datalist>` відрізняється від `<select>`?"),
        [
          L("You can type your own value", "Можна ввести своє значення"),
          L("It's prettier", "Він гарніший"),
          L("It allows several values", "Він дозволяє кілька значень"),
          L("It isn't sent", "Він не надсилається"),
        ],
        "a",
        L("You can type a value that isn't in the list", "Можна ввести значення, якого немає у списку"),
      ),
      q(
        "6",
        L("What is `<legend>`?", "Що таке `<legend>`?"),
        [
          L("A caption of a picture", "Підпис картинки"),
          L("A hint for a field", "Підказка до поля"),
          L("The name of a `<fieldset>` group", "Назва групи `<fieldset>`"),
          L("A caption of a table", "Підпис таблиці"),
        ],
        "c",
      ),
    ]),
  ],
};
