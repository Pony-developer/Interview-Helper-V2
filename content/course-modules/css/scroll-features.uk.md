| Властивість | Для чого |
| --- | --- |
| `scroll-behavior: smooth` | плавні переходи до `#якорів` |
| `scroll-margin-top: 80px` | заголовок не ховається під липкою шапкою |
| `scroll-padding-top: 80px` | те саме, один раз на контейнері прокрутки |
| `overscroll-behavior: contain` | прокрутка вікна не прокручує сторінку позаду |
| `scrollbar-gutter: stable` | сторінка не стрибає, коли з'являється смуга прокрутки |
| `scrollbar-width: thin` / `scrollbar-color` | тонка смуга прокрутки у ваших кольорах |
| `scroll-snap-*` | каруселі, що прилипають |
| `overflow: clip` | обрізає, але не стає контейнером прокрутки: `sticky` працює далі |

## Анімації від прокрутки

Анімація може йти за прокруткою, а не за часом:

```css
.progress {
  position: fixed;
  inset: 0 0 auto;
  height: 4px;
  background: teal;
  transform-origin: left;
  animation: fill linear;
  animation-timeline: scroll(root);
}
@keyframes fill { from { scale: 0 1; } }
```

`scroll(root)` — прокрутка сторінки. Для елемента, що проходить через екран, є `view()`:

```css
.reveal {
  animation: appear linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 100%;
}
@keyframes appear { from { opacity: 0; translate: 0 40px; } }
```

`animation-range` каже, яку частину проходження брати: `entry` (вхід), `exit` (вихід), `cover` (увесь шлях).

Такі анімації працюють поза головним потоком, тож вони плавніші за обробники `scroll` у JavaScript. Пишіть `animation-timeline` після скорочення `animation`, яке його скидає. І тут поважайте `prefers-reduced-motion`.
