import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlWebAppModule: ModuleDef = {
  slug: "html-web-app",
  title: L("A page as an app", "Сторінка як застосунок"),
  slides: [
    lecture("manifest-icons", L("The manifest, icons and feeds", "Маніфест, піктограми та стрічки")),
    htmlPractice({
      slug: "installable",
      title: L("Practice: Make it installable", "Практика: Зробіть застосунком"),
      starter: `<head>
  <title>Space Club</title>

</head>
`,
      solution: `<head>
  <title>Space Club</title>
  <link rel="manifest" href="/app.webmanifest">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/icon-180.png">
  <meta name="theme-color" content="#0b5a43">
  <link rel="alternate" type="application/rss+xml" href="/feed.xml" title="Space Club news">
  <link rel="me" href="https://mastodon.social/@space">
</head>
`,
      checks: [
        check("1", L("The manifest", "Маніфест"), "head > link[rel=manifest][href=\"/app.webmanifest\"]"),
        check("2", L("Both icons", "Обидві піктограми"), "link[rel~=icon][href=\"/icon.svg\"][type=\"image/svg+xml\"]", "link[rel=apple-touch-icon][href=\"/icon-180.png\"]"),
        check("3", L("The theme color", "Колір теми"), "meta[name=theme-color][content=\"#0b5a43\" i]"),
        check("4", L("The feed with a name", "Стрічка з назвою"), "link[rel=alternate][type=\"application/rss+xml\"][href=\"/feed.xml\"][title=\"Space Club news\"]"),
        check("5", L("The profile", "Профіль"), "link[rel~=me][href=\"https://mastodon.social/@space\"]"),
      ],
    }),
    htmlPractice({
      slug: "manifest-json",
      title: L("Practice: Write a manifest", "Практика: Напишіть маніфест"),
      starter: `<script type="application/manifest+json">
{

}
</script>
`,
      solution: `<script type="application/manifest+json">
{
  "name": "Space Club",
  "short_name": "Space",
  "start_url": "/",
  "display": "standalone",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
</script>
`,
      checks: [
        check("1", L("The names", "Назви"), "json(script, name=Space Club)", "json(script, short_name=Space)"),
        check("2", L("The address and the display", "Адреса й вигляд"), "json(script, start_url=/)", "json(script, display=standalone)"),
        check("3", L("The first icon", "Перша піктограма"), "json(script, icons.0.src=/icon-192.png)", "json(script, icons.0.sizes=192x192)", "json(script, icons.0.type=image/png)"),
        check("4", L("The second icon", "Друга піктограма"), "json(script, icons.1.src=/icon-512.png)", "json(script, icons.1.sizes=512x512)"),
      ],
    }),
    quiz("web-app-quiz", L("Quiz: A page as an app", "Квіз: Сторінка як застосунок"), [
      q(
        "1",
        L("What makes a site installable?", "Що дає змогу встановити сайт?"),
        [
          L("`<meta name=\"app\">`", "`<meta name=\"app\">`"),
          L("A manifest with icons", "Маніфест із піктограмами"),
          L("A payment to Apple", "Платіж Apple"),
          L("`<link rel=\"install\">`", "`<link rel=\"install\">`"),
        ],
        "b",
      ),
      q(
        "2",
        L("What does `display: standalone` mean?", "Що означає `display: standalone`?"),
        [
          L("It has no icons", "Не має піктограм"),
          L("The app opens without the address bar", "Застосунок відкривається без адресного рядка"),
          L("It works without the internet", "Працює без інтернету"),
          L("It opens on the second monitor", "Відкривається на другому моніторі"),
        ],
        "b",
      ),
      q(
        "3",
        L("What's needed to work offline?", "Що потрібно для роботи офлайн?"),
        [
          L("`display: standalone`", "`display: standalone`"),
          L("`rel=\"prefetch\"`", "`rel=\"prefetch\"`"),
          L("`<html offline>`", "`<html offline>`"),
          L("A service worker", "Service worker"),
        ],
        "d",
      ),
      q(
        "4",
        L("What's the best way to redirect an old address?", "Як найкраще перенаправити стару адресу?"),
        [
          L("A script with `location`", "Скрипт із `location`"),
          L("A link “Press here”", "Посилання «Натисніть тут»"),
          L("Status 301 from the server", "Статус 301 із сервера"),
          L("`<meta http-equiv=\"refresh\">`", "`<meta http-equiv=\"refresh\">`"),
        ],
        "c",
      ),
    ]),
  ],
};
