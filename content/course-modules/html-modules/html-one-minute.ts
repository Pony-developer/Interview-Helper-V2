import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlOneMinuteModule: ModuleDef = {
  slug: "html-one-minute",
  title: L("Gym: one minute each", "Тренажер: по хвилині на вправу"),
  slides: [
    htmlPractice({
      slug: "min-important",
      title: L("Practice: One important word", "Практика: Одне важливе слово"),
      starter: `<p>It's you who must never open this door.</p>
`,
      solution: `<p>It's <em>you</em> who must <strong>never</strong> open this door.</p>
`,
      maxScore: 2,
      checks: [
        check("1", L("`never` is important", "`never` важливе"), "p > strong ~ /^never$/i"),
        check("2", L("`you` is stressed", "`you` наголошене"), "p > em ~ /^you$/i"),
      ],
    }),
    htmlPractice({
      slug: "min-date",
      title: L("Practice: A date for machines", "Практика: Дата для машин"),
      starter: `<p>Premiere on May 1, 2027. The film lasts 2 hours 10 minutes.</p>
`,
      solution: `<p>Premiere on <time datetime="2027-05-01">May 1, 2027</time>. The film lasts <time datetime="PT2H10M">2 hours 10 minutes</time>.</p>
`,
      maxScore: 2,
      checks: [
        check("1", L("The date", "Дата"), "time[datetime=\"2027-05-01\"] ~ /may 1, 2027/i"),
        check("2", L("The duration", "Тривалість"), "time[datetime=\"PT2H10M\"] ~ /2 hours 10 minutes/i"),
      ],
    }),
    htmlPractice({
      slug: "min-new-tab",
      title: L("Practice: A safe new tab", "Практика: Безпечна нова вкладка"),
      starter: `<a href="https://www.nasa.gov">NASA</a>
`,
      solution: `<a href="https://www.nasa.gov" target="_blank" rel="noopener">NASA (opens in a new tab)</a>
`,
      maxScore: 2,
      checks: [
        check("1", L("A new tab, safely", "Нова вкладка, безпечно"), "a[target=_blank]:is([rel~=noopener], [rel~=noreferrer])"),
        check("2", L("A warning in the text", "Попередження в тексті"), "a ~ /nasa.*\\(opens in a new tab\\)/i"),
      ],
    }),
    htmlPractice({
      slug: "min-field",
      title: L("Practice: One perfect field", "Практика: Одне ідеальне поле"),
      solution: `<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="email" required>
`,
      maxScore: 2,
      checks: [
        check("1", L("A type, a name and a label", "Тип, назва й підпис"), "input[type=email][name]", "labels(input)"),
        check("2", L("Autofill, required", "Автозаповнення, обов'язковість"), "input[autocomplete~=email][required]"),
      ],
    }),
    htmlPractice({
      slug: "min-figure",
      title: L("Practice: A picture with a caption", "Практика: Картинка з підписом"),
      solution: `<figure>
  <img src="moon.jpg" alt="A gray surface covered with craters">
  <figcaption>The far side of the Moon</figcaption>
</figure>
`,
      maxScore: 2,
      checks: [
        check("1", L("The picture is described", "Картинку описано"), "figure img[src=\"moon.jpg\"][alt*=crater i]"),
        check("2", L("The caption is connected", "Підпис пов'язано"), "figure > figcaption ~ /the far side of the moon/i"),
      ],
    }),
    htmlPractice({
      slug: "min-two-rows",
      title: L("Practice: A table in a minute", "Практика: Таблиця за хвилину"),
      starter: `Coffee 60
Tea 40
`,
      solution: `<table>
  <tr><th scope="col">Drink</th><th scope="col">Price</th></tr>
  <tr><td>Coffee</td><td>60</td></tr>
  <tr><td>Tea</td><td>40</td></tr>
</table>
`,
      maxScore: 2,
      checks: [
        check("1", L("2 columns and 3 rows", "2 колонки й 3 рядки"), "grid(table, 2x3)", "td ~ /^coffee$/i"),
        check("2", L("Headers of columns", "Заголовки колонок"), "2 th[scope=col]", "th ~ /^price$/i"),
      ],
    }),
    htmlPractice({
      slug: "min-toggle",
      title: L("Practice: A button with two states", "Практика: Кнопка з двома станами"),
      starter: `<form>
  <button class="on">Mute</button>
</form>
`,
      solution: `<form>
  <button type="button" class="on" aria-pressed="true">Mute</button>
</form>
`,
      maxScore: 2,
      checks: [
        check("1", L("The state \"pressed\"", "Стан «натиснуто»"), "button[aria-pressed=true] ~ /^mute$/i"),
        check("2", L("It doesn't send the form", "Форму не надсилає"), "form button[type=button]"),
      ],
    }),
    htmlPractice({
      slug: "min-quote",
      title: L("Practice: A quote and its author", "Практика: Цитата та її автор"),
      solution: `<figure>
  <blockquote>
    <p>Stay hungry, stay foolish.</p>
  </blockquote>
  <figcaption>Steve Jobs</figcaption>
</figure>
`,
      maxScore: 2,
      checks: [
        check("1", L("The quote is in `<blockquote>`", "Цитата — у `<blockquote>`"), "figure > blockquote ~ /^stay hungry, stay foolish\\.?$/i"),
        check("2", L("The author is in the caption", "Автор — у підписі"), "figure > figcaption ~ /steve jobs/i"),
      ],
    }),
    htmlPractice({
      slug: "min-lang",
      title: L("Practice: Foreign words", "Практика: Чужі слова"),
      starter: `<p>Déjà vu, or, as they say in Berlin, Schadenfreude.</p>
`,
      solution: `<p><i lang="fr">Déjà vu</i>, or, as they say in Berlin, <i lang="de">Schadenfreude</i>.</p>
`,
      maxScore: 2,
      checks: [
        check("1", L("The French word", "Французьке слово"), "i[lang=fr] ~ /^déjà vu$/i"),
        check("2", L("The German word", "Німецьке слово"), "i[lang=de] ~ /^schadenfreude$/i"),
      ],
    }),
    htmlPractice({
      slug: "min-radio-yes-no",
      title: L("Practice: Yes or no", "Практика: Так чи ні"),
      solution: `<fieldset>
  <legend>Do you agree?</legend>
  <label><input type="radio" name="agree" value="yes" required> Yes</label>
  <label><input type="radio" name="agree" value="no"> No</label>
</fieldset>
`,
      maxScore: 2,
      checks: [
        check("1", L("The question names the group", "Питання називає групу"), "fieldset > legend ~ /^do you agree\\?$/i"),
        check("2", L("Two options of one group with labels", "Два варіанти однієї групи з підписами"), "input[type=radio][name=agree][value=yes]", "input[type=radio][name=agree][value=no]", "labels(input)"),
        check("3", L("Nothing is chosen, but it's obligatory", "Нічого не вибрано, але обов'язково"), "input[required]", "! input[checked]"),
      ],
    }),
    htmlPractice({
      slug: "min-progress",
      title: L("Practice: How much is left", "Практика: Скільки лишилося"),
      solution: `<label>Course <progress value="7" max="10">7 of 10</progress></label>
`,
      maxScore: 2,
      checks: [
        check("1", L("7 of 10", "7 із 10"), "progress[value=\"7\"][max=\"10\"]"),
        check("2", L("The name is `Course`", "Назва — `Course`"), "name(progress) ~ /^course/i"),
      ],
    }),
    htmlPractice({
      slug: "min-phone-hours",
      title: L("Practice: A shop's contacts", "Практика: Контакти магазину"),
      starter: `Call +380 44 123 45 67 from 9:00
`,
      solution: `<address>
  Call <a href="tel:+380441234567">+380 44 123 45 67</a> from <time datetime="09:00">9:00</time>
</address>
`,
      maxScore: 2,
      checks: [
        check("1", L("The phone dials, inside `<address>`", "Телефон набирається, всередині `<address>`"), "address a[href=\"tel:+380441234567\"]"),
        check("2", L("The time is for machines", "Час — для машин"), "address time[datetime=\"09:00\"]"),
      ],
    }),
  ],
};
