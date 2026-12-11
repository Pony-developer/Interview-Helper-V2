```html
<video controls width="640" height="360" poster="cover.jpg" preload="metadata">
  <source src="film.webm" type="video/webm">
  <source src="film.mp4" type="video/mp4">
  <track kind="captions" src="film.en.vtt" srclang="en" label="English" default>
  <p>Your browser can't play it. <a href="film.mp4">Download the film</a>.</p>
</video>
```

Браузер бере перший `<source>`, який уміє відтворити. Текст усередині — лише для дуже старих браузерів.

| Атрибут | Що робить |
| --- | --- |
| `controls` | кнопки; без нього нема чого натискати |
| `poster` | картинка до початку |
| `preload` | `none`, `metadata` (тривалість і розмір) або `auto` |
| `muted` | без звуку |
| `autoplay` | починає саме; браузери дозволяють лише разом із `muted` |
| `loop` | по колу |
| `playsinline` | не відкриває на весь екран в iPhone |

Відео замість GIF: `<video autoplay muted loop playsinline>`. Усе, що рухається довше п'яти секунд, людина має могти зупинити.

## Субтитри

`<track>` — текстовий файл WebVTT:

```text
WEBVTT

00:00:01.000 --> 00:00:04.000
Three, two, one… Liftoff!
```

`kind="captions"` — для тих, хто не чує (зі звуками: «[music]»), `subtitles` — переклад, `chapters` — розділи. Субтитри допомагають і в галасливому автобусі.

## Аудіо

`<audio controls src="podcast.mp3"></audio>` має ті самі атрибути, крім розміру й обкладинки. Поруч покладіть текстову розшифровку: її можна шукати й перекладати.
