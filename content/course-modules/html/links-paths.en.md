```html
<a href="https://example.com/tents">Tents</a>
```

`href` (*hypertext reference*) is the address. Without `href`, `<a>` isn't a link: it can't be clicked or reached from the keyboard.

## Absolute and relative

Let the current page be `https://shop.com/tents/nova.html`:

| `href` | Where it leads | Kind |
| --- | --- | --- |
| `https://nasa.gov` | another site | absolute |
| `/contacts` | `shop.com/contacts` | from the root of the site |
| `luna.html` | `shop.com/tents/luna.html` | from the current folder |
| `./luna.html` | the same | from the current folder |
| `../boots/` | `shop.com/boots/` | one folder up |
| `?sort=price` | the same page with a parameter | |
| `#size` | the element with `id="size"` here | an anchor |
| `//cdn.com/a.js` | the same protocol, another site | outdated |

Don't forget `https://` for another site: `href="nasa.gov"` is a **file** called nasa.gov in the current folder.

## Anchors

```html
<a href="#reviews">Reviews</a>
…
<h2 id="reviews">Reviews</h2>
```

`id` must be unique, have no spaces and is case-sensitive. `#` or `#top` returns to the top. You can link to a place on another page: `/tents#reviews`.

## Other protocols

| `href` | What it opens |
| --- | --- |
| `mailto:hi@shop.com?subject=Hello` | a new email |
| `tel:+380441234567` | a call; the international format, no spaces |
| `sms:+380441234567` | a message |

`javascript:void(0)` and `href="#"` for an action are a mistake: an action is `<button>`.
