```html
<video controls width="640" height="360" poster="cover.jpg" preload="metadata">
  <source src="film.webm" type="video/webm">
  <source src="film.mp4" type="video/mp4">
  <track kind="captions" src="film.en.vtt" srclang="en" label="English" default>
  <p>Your browser can't play it. <a href="film.mp4">Download the film</a>.</p>
</video>
```

The browser takes the first `<source>` it can play. The text inside is only for very old browsers.

| Attribute | What it does |
| --- | --- |
| `controls` | buttons; without it there's nothing to press |
| `poster` | the picture before the start |
| `preload` | `none`, `metadata` (length and size) or `auto` |
| `muted` | without sound |
| `autoplay` | starts itself; browsers allow it only together with `muted` |
| `loop` | in a circle |
| `playsinline` | doesn't open full screen on an iPhone |

A video instead of a GIF: `<video autoplay muted loop playsinline>`. A person must be able to stop anything that moves for more than five seconds.

## Subtitles

`<track>` is a WebVTT text file:

```text
WEBVTT

00:00:01.000 --> 00:00:04.000
Three, two, one… Liftoff!
```

`kind="captions"` is for those who can't hear (with sounds: "[music]"), `subtitles` is a translation, `chapters` are parts. Captions help in a noisy bus, too.

## Audio

`<audio controls src="podcast.mp3"></audio>` has the same attributes, but no size or poster. Put a text transcript next to it: it can be searched and translated.
