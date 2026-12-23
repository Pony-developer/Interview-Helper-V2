import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlMediaModule: ModuleDef = {
  slug: "html-media",
  title: L("Video, audio and frames", "Відео, аудіо та фрейми"),
  slides: [
    lecture("audio-video", L("Video and audio", "Відео й аудіо")),
    htmlPractice({
      slug: "video-player",
      title: L("Practice: A video player", "Практика: Відеоплеєр"),
      solution: `<video controls width="640" height="360" poster="cover.jpg">
  <source src="launch.webm" type="video/webm">
  <source src="launch.mp4" type="video/mp4">
  <track kind="captions" src="launch.en.vtt" srclang="en" label="English">
</video>
`,
      checks: [
        check("1", L("A video with buttons, 640 by 360", "Відео з кнопками, 640 на 360"), "video[controls][width=\"640\"][height=\"360\"]"),
        check("2", L("The cover is `cover.jpg`", "Обкладинка — `cover.jpg`"), "video[poster=\"cover.jpg\"]"),
        check("3", L("WebM, then MP4, with types", "WebM, тоді MP4, з типами"), "video > source[src=\"launch.webm\"][type=\"video/webm\"] >> video > source[src=\"launch.mp4\"][type=\"video/mp4\"]"),
        check("4", L("Captions: file, language and name", "Субтитри: файл, мова й назва"), "video > track[kind=captions][src=\"launch.en.vtt\"][srclang=en][label=\"English\" i]"),
      ],
    }),
    htmlPractice({
      slug: "video-background",
      title: L("Practice: A video instead of a GIF", "Практика: Відео замість GIF"),
      starter: `<img src="waves.gif" alt="Waves on a beach" width="600" height="400">
`,
      solution: `<video src="waves.mp4" autoplay muted loop playsinline width="600" height="400" aria-label="Waves on a beach"></video>
`,
      checks: [
        check("1", L("There's `waves.mp4` in a `<video>` instead of the GIF", "Замість GIF — `waves.mp4` у `<video>`"), "video:is([src=\"waves.mp4\"], :has(source[src=\"waves.mp4\"]))", "! img"),
        check("2", L("It starts by itself, silently and in a circle", "Починається само, без звуку, по колу"), "video[autoplay][muted][loop]"),
        check("3", L("It doesn't open full screen on an iPhone", "Не відкривається на весь екран в iPhone"), "video[playsinline]"),
        check("4", L("The description and the size are kept", "Опис і розмір збережено"), "video[aria-label=\"Waves on a beach\"][width=\"600\"][height=\"400\"]"),
      ],
    }),
    htmlPractice({
      slug: "podcast",
      title: L("Practice: A podcast", "Практика: Подкаст"),
      starter: `Episode 7. Why we fly to Mars
May 12, 2026

Transcript
`,
      solution: `<article>
  <h2>Episode 7. Why we fly to Mars</h2>
  <p><time datetime="2026-05-12">May 12, 2026</time></p>
  <audio controls preload="none" src="episode-7.mp3"></audio>
  <p><a href="episode-7.html">Transcript</a></p>
</article>
`,
      checks: [
        check("1", L("An `<article>` with a heading", "`<article>` із заголовком"), "article > :is(h1, h2, h3) ~ /why we fly/i"),
        check("2", L("The date in `<time>`", "Дата в `<time>`"), "article time[datetime=\"2026-05-12\"]"),
        check("3", L("A player with buttons that doesn't load in advance", "Плеєр із кнопками, що не завантажує наперед"), "article audio[controls][preload=none]:is([src=\"episode-7.mp3\"], :has(source[src=\"episode-7.mp3\"]))"),
        check("4", L("A link to the transcript", "Посилання на розшифровку"), "article a[href=\"episode-7.html\"] ~ /transcript/i"),
      ],
    }),
    lecture("iframes", L("Other pages inside yours", "Чужі сторінки у вашій")),
    htmlPractice({
      slug: "map-embed",
      title: L("Practice: A map and a widget", "Практика: Карта й віджет"),
      starter: `<iframe src="https://maps.example.com/kyiv"></iframe>
<iframe src="https://ads.example.com"></iframe>
`,
      solution: `<iframe src="https://maps.example.com/kyiv" title="Map of our office" width="600" height="400" loading="lazy"></iframe>
<iframe src="https://ads.example.com" title="Ad" sandbox="allow-scripts"></iframe>
`,
      checks: [
        check("1", L("The map has a name and a size", "Карта має назву й розмір"), "iframe[src*=maps][title=\"Map of our office\"][width=\"600\"][height=\"400\"]"),
        check("2", L("The map is lazy", "Карта «лінива»"), "iframe[src*=maps][loading=lazy]"),
        check("3", L("The widget has a name", "Віджет має назву"), "iframe[src*=ads][title=\"Ad\" i]"),
        check("4", L("The sandbox allows only scripts", "Пісочниця дозволяє лише скрипти"), "iframe[src*=ads][sandbox=\"allow-scripts\"]"),
      ],
    }),
    quiz("media-quiz", L("Quiz: Video, audio and frames", "Квіз: Відео, аудіо та фрейми"), [
      q(
        "1",
        L("Why doesn't this video start by itself?\n\n```html\n<video src=\"film.mp4\" autoplay loop></video>\n```", "Чому це відео не починається само?\n\n```html\n<video src=\"film.mp4\" autoplay loop></video>\n```"),
        [
          L("It has no `poster`", "Немає `poster`"),
          L("It isn't `muted`", "Немає `muted`"),
          L("It has no `controls`", "Немає `controls`"),
          L("MP4 can't autoplay", "MP4 не вміє грати само"),
        ],
        "b",
      ),
      q(
        "2",
        L("Which `<source>` does the browser choose?", "Який `<source>` вибере браузер?"),
        [
          L("The smallest one", "Найменший"),
          L("The first one it can play", "Перший, який уміє відтворити"),
          L("The last one", "Останній"),
          L("All in turn", "Усі по черзі"),
        ],
        "b",
      ),
      q(
        "3",
        L("What are captions for?", "Для чого субтитри типу captions?"),
        [
          L("For blind people", "Для незрячих"),
          L("For deaf people", "Для нечутних людей"),
          L("For speeding up the loading", "Для швидшого завантаження"),
          L("For watching without sound", "Для перегляду без звуку"),
        ],
        ["b", "d"],
      ),
      q(
        "4",
        L("Which attribute is required for an accessible `<iframe>`?", "Який атрибут обов'язковий для доступного `<iframe>`?"),
        [
          L("`alt`", "`alt`"),
          L("`name`", "`name`"),
          L("`title`", "`title`"),
          L("`label`", "`label`"),
        ],
        "c",
      ),
      q(
        "5",
        L("What does `<iframe sandbox>` with no value allow?", "Що дозволяє `<iframe sandbox>` без значення?"),
        [
          L("Almost nothing", "Майже нічого"),
          L("Everything", "Усе"),
          L("Only scripts", "Лише скрипти"),
          L("Only forms", "Лише форми"),
        ],
        "a",
        L("Nothing dangerous: no scripts, forms or windows", "Нічого небезпечного: ні скриптів, ні форм, ні вікон"),
      ),
      q(
        "6",
        L("Google's home page doesn't open in your frame. Why?", "Головна Google не відкривається у вашому фреймі. Чому?"),
        [
          L("Frames are obsolete", "Фрейми застаріли"),
          L("Its server forbids that with a header", "Її сервер забороняє це заголовком"),
          L("You need `allow=\"google\"`", "Потрібен `allow=\"google\"`"),
          L("There's no `title`", "Немає `title`"),
        ],
        "b",
      ),
    ]),
  ],
};
