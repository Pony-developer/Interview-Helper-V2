`<iframe>` is a window to another page: a map, a video, a payment form.

```html
<iframe
  src="https://www.youtube-nocookie.com/embed/abc"
  title="The launch of Artemis II"
  width="560" height="315"
  loading="lazy"
  allow="fullscreen"
  sandbox="allow-scripts allow-same-origin"
></iframe>
```

- `title` is obligatory: otherwise the reader announces "frame" and reads out the address.
- `loading="lazy"`: a frame is a whole page with its own styles and scripts, so don't load it before it's needed.
- `allow` is the list of permissions: `camera`, `geolocation`, `fullscreen`.
- `srcdoc="<p>Hi</p>"` is HTML right in the attribute, instead of an address.

## sandbox: the frame under lock

An empty `sandbox` forbids everything: scripts, forms, new windows. Permissions are added one by one:

| Word | Allows |
| --- | --- |
| `allow-scripts` | scripts |
| `allow-forms` | sending forms |
| `allow-popups` | new windows |
| `allow-same-origin` | access to its own cookies and storage |

If the page in the frame is **yours**, `allow-scripts` together with `allow-same-origin` is the same as no sandbox: the page can remove the attribute.

## A frame doesn't open

Many sites forbid showing themselves in frames with the headers `X-Frame-Options` or `Content-Security-Policy: frame-ancestors`. It's protection from *clickjacking*: an invisible frame over a fake button. HTML can't get around it.
