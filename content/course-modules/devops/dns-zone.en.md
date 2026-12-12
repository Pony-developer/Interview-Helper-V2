The shop at `example.com` is moving from an old server (`198.51.100.7`) to the master node of the new cluster, `203.0.113.10`. Mail stays where it is.

Edit the zone file:

1. Lower the default TTL to `300` seconds, so the move takes minutes, not a day.
2. Point the domain itself (`@`) to `203.0.113.10` with an `A` record.
3. Make `www` an alias (`CNAME`) of `example.com.`, so it never needs its own address again.
4. Nothing of the site may point to `198.51.100.7` any more.
5. Don't touch the mail: the `mail` record and the `MX` record stay as they are.
6. Add a `CAA` record that allows only `letsencrypt.org` to issue certificates for the domain.

Write one record per line: `name IN TYPE value`. The checklist under the editor shows what is checked.
