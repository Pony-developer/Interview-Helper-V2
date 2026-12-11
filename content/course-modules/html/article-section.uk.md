Три питання по черзі:

1. **Чи має це сенс окремо**, у стрічці чи на іншому сайті? → `<article>`: новина, картка товару, коментар, віджет.
2. **Чи це розділ** із заголовком, частина цілого? → `<section>`.
3. **Це лише для стилів чи скриптів?** → `<div>`.

```html
<article>
  <header>
    <h2>How we flew to Mars</h2>
    <p>Olena Koval, <time datetime="2026-05-12">May 12</time></p>
  </header>
  <p>It all started…</p>

  <section>
    <h3>The launch</h3>
    <p>…</p>
  </section>

  <footer>Tags: space, Mars</footer>
</article>
```

## Вкладені статті

Коментар під статтею — це стаття в статті: `<article>` → `<section>` «Коментарі» → `<article>` на кожен.

## section — це не «div із назвою»

`<section>` без заголовка — майже завжди помилка. Орієнтиром він стає, лише коли має назву (`aria-labelledby`, що вказує на заголовок):

```html
<section aria-labelledby="reviews">
  <h2 id="reviews">Reviews</h2>
</section>
```

## hgroup

Заголовок із підзаголовком: `<hgroup><h1>Dune</h1><p>A desert planet story</p></hgroup>`. Підзаголовок не потрапляє до змісту.

## Міф про структуру документа

Колись казали: «у кожному `section` починайте з `h1` заново, браузер сам визначить рівень». Жоден браузер цього не робив, і ідею прибрали зі стандарту. Рівні задавайте самі: `h1` → `h2` → `h3`.
