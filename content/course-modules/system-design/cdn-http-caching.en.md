A content delivery network (CDN) is a fleet of caching proxies in hundreds of locations (points of presence, PoPs) close to users. It's the cheapest way to make a global product fast and to keep traffic off your origin servers.

## What a CDN does

- **Caches** static files (images, video segments, scripts, styles, downloads) and cacheable dynamic responses near users.
- **Terminates TLS** close to the user, saving round trips, and keeps warm connections back to the origin.
- **Absorbs spikes and attacks**: DDoS protection, a web application firewall (WAF), bot management, rate limiting.
- **Runs code at the edge**: redirects, A/B routing, header rewriting, auth token checks, even small API handlers.
- **Optimises**: compression (Brotli, gzip), image resizing and format conversion, HTTP/3.

## Push versus pull

| | Pull (origin pull) | Push |
| --- | --- | --- |
| How content gets there | the first request for a URL fetches it from the origin and caches it | you upload content to the CDN storage ahead of time |
| Good for | websites, APIs, most content | large files, video libraries, predictable releases |
| Downsides | first request per PoP is slow | you manage uploads and storage |

An **origin shield** (a mid-tier cache) sits between PoPs and the origin so that a miss in 200 PoPs becomes one request to the origin.

## HTTP caching headers

The `Cache-Control` header tells browsers and CDNs what to do:

| Directive | Meaning |
| --- | --- |
| `max-age=N` | fresh for N seconds (browsers and shared caches) |
| `s-maxage=N` | overrides max-age for shared caches (CDNs) |
| `public` / `private` | may be stored by shared caches / only by the user's browser |
| `no-cache` | may store, but must revalidate before each use |
| `no-store` | never store (sensitive data) |
| `immutable` | won't change during max-age; don't even revalidate |
| `stale-while-revalidate=N` | may serve stale for N seconds while refreshing in the background |
| `stale-if-error=N` | may serve stale for N seconds if the origin errors |

**Validation**: the response carries an `ETag` (a version tag) or `Last-Modified`. When it goes stale, the cache asks `If-None-Match: "<etag>"`; if unchanged, the origin answers `304 Not Modified` with no body.

**Vary**: `Vary: Accept-Encoding` (or `Accept-Language`) tells caches to store a separate copy per header value. Varying on `Cookie` or `User-Agent` destroys the hit ratio.

## Patterns

**Fingerprinted static assets.** Build tools name files by content hash: `app.3f9a1c.js`. Serve them with `Cache-Control: public, max-age=31536000, immutable`. A new version gets a new name, so there's no invalidation problem. The HTML that references them is cached briefly or revalidated (`no-cache`).

**Public dynamic pages.** A product page might use `s-maxage=60, stale-while-revalidate=300`: the CDN serves it for a minute, then refreshes in the background, while users always get a fast response.

**Personalised content.** `Cache-Control: private` or `no-store`. Alternatively cache the public shell at the edge and load personal parts with separate API calls, or assemble at the edge with edge compute.

**APIs.** GET responses that are the same for everyone (catalogue, exchange rates) can be cached with short `s-maxage`. Use cache keys that include the relevant query parameters, and nothing else.

## Invalidation at the CDN

- **Purge** by URL, by prefix, or by **surrogate keys / cache tags** (tag every product page with `product-9001`, purge the tag when the product changes). Purges propagate in seconds but cost API calls; don't purge on every write of a hot object.
- Prefer **versioned URLs** for assets, and short TTLs + revalidation for HTML.

## Video and large files

Video is split into small segments (2–10 s) in several bitrates (HLS, DASH). Each segment is a cacheable file, so the CDN serves video like any static content; players switch bitrate as bandwidth changes. The video streaming case study goes further.

## Security notes

- Never cache responses with `Set-Cookie` or user data in a shared cache. Misconfigured caching of personal pages is a real data-leak class ("web cache deception").
- Lock the origin so only the CDN can reach it (allow-list CDN IPs or require a secret header / mTLS), or attackers bypass the WAF.
- Use signed URLs or signed cookies for private content (paid videos, private files).

## Numbers to remember

A good CDN hit ratio for static content is 90–99%. If 95% of 10 GB/s is served from the edge, your origin serves only 0.5 GB/s, and your egress bill (from the cloud) drops accordingly.
