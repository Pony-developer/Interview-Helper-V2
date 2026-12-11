Three questions in order:

1. **Would it make sense on its own**, in a feed or on another site? → `<article>`: a news item, a product card, a comment, a widget.
2. **Is it a chapter** with a heading, a part of a whole? → `<section>`.
3. **Is it only for styles or scripts?** → `<div>`.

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

## Nested articles

A comment under an article is an article inside the article: `<article>` → `<section>` "Comments" → `<article>` for each one.

## section is not "a div with a name"

A `<section>` without a heading is almost always a mistake. It becomes a landmark only with a name (`aria-labelledby` pointing at its heading):

```html
<section aria-labelledby="reviews">
  <h2 id="reviews">Reviews</h2>
</section>
```

## hgroup

A heading with a subtitle: `<hgroup><h1>Dune</h1><p>A desert planet story</p></hgroup>`. The subtitle doesn't get into the table of contents.

## The myth of the outline

They used to say: "inside a `section` start from `h1` again, the browser will work out the level". No browser has ever done that, and the idea was removed from the standard. Set the levels yourself: `h1` → `h2` → `h3`.
