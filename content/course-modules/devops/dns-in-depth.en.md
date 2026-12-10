"It's always DNS" is a joke because it's so often true. DNS turns names into addresses, and almost every request starts with it.

## Who answers

```text
 browser ─► resolver (your provider, 1.1.1.1) ─► root "."       → ask .com
                                              ─► .com           → ask ns1.example.com
                                              ─► ns1.example.com → 203.0.113.10
```

The resolver remembers the answer for the **TTL** given in the record. The **authoritative** server (Route 53, Cloudflare, Azure DNS) holds the truth; everyone else holds copies.

## Record types

| Type | Holds | Example |
| --- | --- | --- |
| `A` / `AAAA` | an IPv4 / IPv6 address | `shop → 203.0.113.10` |
| `CNAME` | another name | `www → shop.example.com` |
| `MX` | mail servers | `10 mail.example.com` |
| `TXT` | any text | domain ownership, SPF, DKIM |
| `NS` | who is responsible for the zone | `ns1.example.com` |
| `CAA` | who may issue certificates | `0 issue "letsencrypt.org"` |
| `SRV` | host and port of a service | used by Kubernetes, AD |

A `CNAME` can't stand at the root of a domain (`example.com`), because other records must live there. Clouds offer a workaround: `ALIAS` / `ANAME`.

## Moving a site without downtime

1. **Two days before**: lower the TTL to 60 seconds.
2. Wait until the *old* TTL has passed.
3. Start the new server and check it: `curl --resolve shop.example.com:443:203.0.113.20 https://shop.example.com`.
4. Change the record.
5. Keep the old server running until its traffic dies out: some resolvers ignore the TTL.
6. Put the TTL back.

## Diagnosis

```bash
dig +short shop.example.com            # what does my resolver say?
dig shop.example.com @ns1.example.com  # what does the authoritative one say?
dig +trace shop.example.com            # the whole way from the root
resolvectl flush-caches                # clear the local cache
```

If the two first answers differ, it's a cache: wait for the TTL.

| Answer | Meaning |
| --- | --- |
| `NXDOMAIN` | the name doesn't exist (a typo, the record wasn't created) |
| `SERVFAIL` | the authoritative server is broken, or DNSSEC |
| empty `NOERROR` | the name exists, but not this type of record |
| timeout | the resolver isn't reachable: firewall, port 53 |

Negative answers are cached too! If you opened a site *before* creating its record, you'll keep seeing `NXDOMAIN` for a while.

## In an interview

*"You changed the A record, but half the users still reach the old server. Why?"* Caches live until the TTL runs out: in resolvers, operating systems, browsers, even in long-lived connection pools of applications (Java once cached DNS forever). So the old server can't be switched off at once.
