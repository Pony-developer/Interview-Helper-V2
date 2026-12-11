A site can be installed on a phone or computer like an app (a *PWA*, progressive web app). HTML's part is several lines in the head:

```html
<link rel="manifest" href="/app.webmanifest">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#0b5a43">
```

The manifest is a JSON file:

```json
{
  "name": "Space Club",
  "short_name": "Space",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#0b5a43",
  "background_color": "#ffffff",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

`display: standalone` is a window without the address bar. To work offline, a *service worker* is needed as well: that's already JavaScript.

## Feeds and other links

| `rel` | What it is |
| --- | --- |
| `alternate` + `type="application/rss+xml"` | a news feed: readers will find it themselves |
| `search` | your search in the browser's line |
| `license`, `author`, `help` | a license, the author, help |
| `me` | "this profile is mine too": Mastodon checks it |
| `next`, `prev` | the neighboring pages of a series |
| `canonical` | the main address |

## Refresh and redirect

`<meta http-equiv="refresh" content="5; url=/new">` goes to another page after 5 seconds. Better not: it breaks "Back", and a slow reader doesn't have time. The right way is the status 301 from the server.
