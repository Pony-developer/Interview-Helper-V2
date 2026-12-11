## The text of a link

A screen reader can list all the links of a page. Imagine: "here, here, more, more, click here". The text must be clear **without its surroundings**:

```html
<!-- Bad -->
To download the report, click <a href="/report.pdf">here</a>.

<!-- Good -->
<a href="/report.pdf">Download the 2026 report (PDF, 2 MB)</a>
```

Search engines also learn from the link's text what the next page is about.

## A new tab

```html
<a href="https://nasa.gov" target="_blank" rel="noopener">NASA (opens in a new tab)</a>
```

- `target="_blank"` opens a new tab. Use it rarely: the Back button won't work there. It's fine when the person would lose a half-filled form.
- `rel="noopener"` doesn't let the new page control yours through `window.opener`. Modern browsers do this by themselves, but the attribute is still expected in reviews. `noreferrer` also hides where the visitor came from.
- `rel="nofollow"`, `ugc`, `sponsored` tell search engines not to trust the link: comments, ads.

## Link or button?

| | `<a href>` | `<button>` |
| --- | --- | --- |
| What it does | **goes** somewhere | **does** something |
| Keyboard | Enter | Enter and Space |
| Right click → "new tab" | yes | no |
| Examples | a menu, a card | save, open a window, delete |

## A whole card as a link

`<a>` may wrap blocks: headings, pictures. But it can't contain another link or a button. And the text of such a link is **everything** inside, so keep it short.

## A skip link

The first link on a page with a long menu: `<a href="#main">Skip to content</a>`. It saves keyboard users twenty presses of Tab.
