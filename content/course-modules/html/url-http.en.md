You type an address, and in a second there's a page. What happened in between?

1. **DNS**: the browser asks which IP address the name `spaceclub.ua` has.
2. **Connection**: TCP and TLS (that's the `s` in `https`), or QUIC for both at once.
3. **Request**: `GET /tents?sort=price HTTP/2`.
4. **Response**: a status, headers and the HTML.
5. The browser reads the HTML and requests everything it mentions: styles, scripts, pictures.

## The parts of an address

```text
https://shop.spaceclub.ua:443/tents/nova?color=green&size=2#reviews
└─┬─┘   └───────┬───────┘└┬─┘└────┬────┘└────────┬────────┘└──┬───┘
protocol       host      port    path          query       fragment
```

- The **fragment** isn't sent to the server: only the browser needs it.
- The **query** is `name=value` pairs joined by `&`. In HTML, `&` in an address is written as `&amp;`: `href="?a=1&amp;b=2"`.
- A space and non-Latin letters are encoded: `%20`, `%D0%BC`. JavaScript does it with `encodeURIComponent`.
- The **origin** is protocol + host + port. A script of one origin can't read pages of another.

## Statuses

| Code | Meaning |
| --- | --- |
| 200 | all right |
| 301, 302 | moved for good, temporarily |
| 304 | nothing has changed, take it from your cache |
| 401, 403 | log in; not allowed |
| 404, 410 | there's no such page; it has been removed |
| 500, 503 | the server broke; it's overloaded |

The `Content-Type: text/html; charset=utf-8` header tells the browser it's HTML. It's stronger than `<meta charset>`.
