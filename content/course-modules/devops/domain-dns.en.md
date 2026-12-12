Before any Kubernetes, the name `example.com` has to lead to your server. That is DNS: the internet's phone book.

## Three parties

| Party | What it does | Example |
| --- | --- | --- |
| **Registrar** | sells you the right to the name | the shop where you bought the domain |
| **DNS hosting** | stores the records of your zone | the registrar itself, Cloudflare, Route 53 |
| **Resolver** | answers browsers, caching answers | your provider, `8.8.8.8`, `1.1.1.1` |

At the registrar you set the **nameservers** (NS): who hosts your zone. You can keep the registrar's own or move to, say, Cloudflare. All other records are edited where the zone is hosted.

## The records you'll use

| Record | Means | Example |
| --- | --- | --- |
| `A` | name → IPv4 address | `@ IN A 203.0.113.10` |
| `AAAA` | name → IPv6 address | `@ IN AAAA 2001:db8::10` |
| `CNAME` | name → another name | `www IN CNAME example.com.` |
| `MX` | where mail for the domain goes | `@ IN MX 10 mail.example.com.` |
| `TXT` | free text: domain verification, SPF | `@ IN TXT "v=spf1 …"` |
| `CAA` | which authorities may issue certificates | `@ IN CAA 0 issue "letsencrypt.org"` |

`@` means the domain itself. A trailing dot (`example.com.`) means "a full name, don't append the zone". The domain itself can't be a CNAME, so it gets an `A` record, and `www` usually becomes a CNAME to it.

## TTL: how long answers are cached

Every record has a **TTL** in seconds. Resolvers keep the answer that long. A TTL of a day is economical but makes changes slow: after you move the site, some visitors keep hitting the old server until their cached answer expires.

The trick for a planned move: a day before, lower the TTL to 300 seconds; after the move and checks, raise it again.

## Checking

```bash
dig +short example.com A            # what the world sees
dig +short example.com @1.1.1.1     # ask a specific resolver
dig example.com NS                  # who hosts the zone
nslookup example.com                # the same on Windows
```

"Propagation" isn't anything spreading: it's caches expiring. If `dig` at your DNS host shows the new address and a public resolver shows the old one, wait for the TTL.

## Why this matters for Kubernetes

The Ingress later routes requests **by host name**, and Let's Encrypt will check that you control the domain by connecting to it. Both only work once the A record points to the cluster. Point the domain first, and check it with `dig` before blaming the cluster.

With one entry point the A record goes to the node that receives web traffic. With several nodes you'd put a load balancer, or several A records, in front; that comes up again in the last lecture.
