Most outages are caused by changes: new code, new configuration, schema migrations. A design that can't be changed safely isn't highly available, so delivery is part of system design.

## Deployment strategies

| Strategy | How | Pros | Cons |
| --- | --- | --- | --- |
| Recreate | stop old, start new | simple | downtime |
| Rolling | replace instances a few at a time | no extra capacity, no downtime | old and new versions run side by side; slow rollback |
| Blue-green | run a full new environment (green), switch traffic at once, keep blue for rollback | instant switch and rollback | double capacity during the switch; database must work for both |
| Canary | send 1% → 5% → 25% → 100% of traffic to the new version, comparing metrics at each step | limits blast radius, data-driven | needs good metrics and traffic routing |
| Shadow (dark launch) | mirror real traffic to the new version, discard its responses | tests under real load without risk | side effects must be suppressed |

**Automated canary analysis** compares error rates and latency of the canary with the baseline and rolls back automatically on regression.

## Feature flags

Separate **deploying** code from **releasing** features:

- Ship code turned off; enable it for internal users, then a percentage of users, a region, a tenant.
- Instant kill switch without a redeploy.
- A/B experiments.
- Trunk-based development: incomplete features merged behind flags.

Costs: flag debt (remove old flags), combinatorial testing, a flag service that must be highly available (cache flags locally; define safe defaults).

## Backward and forward compatibility

During any rollout, old and new versions run at the same time, and must coexist:

- **APIs**: new versions accept old requests; changes are additive.
- **Messages/events**: consumers tolerate unknown fields and older versions; deploy consumers before producers that emit new fields.
- **Databases**: the schema must work with both the old and the new code.

## Zero-downtime schema changes: expand and contract

Renaming `users.name` to `users.full_name`:

1. **Expand**: add the `full_name` column (nullable). Deploy.
2. **Dual write**: code writes both columns. Deploy.
3. **Backfill**: copy existing data in batches (throttled, so the database isn't overloaded).
4. **Switch reads** to `full_name`. Deploy.
5. **Stop writing** `name`. Deploy.
6. **Contract**: drop `name` in a later release.

Other rules: add indexes concurrently (`CREATE INDEX CONCURRENTLY`), avoid long table locks, avoid big transactions, test migrations on production-sized data, and make every step reversible.

## Configuration changes

Treat config like code: versioned, reviewed, rolled out gradually with validation, and fast to revert. A bad config push to every server at once is a classic global outage.

## Rollback versus roll forward

- Rollback must be fast and practised; keep the previous version deployable.
- Some changes can't be rolled back (a destructive migration, an emitted event, a sent email): design them as separate, later, reversible-before-the-point-of-no-return steps.

## Release safety in a multi-region system

Deploy region by region (or cell by cell), starting with the smallest or least critical, with bake time between waves. Never deploy everywhere at once.

## CI/CD pipeline essentials

Build once, promote the same artifact through environments; automated tests (unit, contract, integration); security scans; infrastructure as code; approvals where regulation requires; automatic rollback on failed health checks.

## Interview phrasing

"We deploy with canaries per region: 1% for 15 minutes with automated analysis of error rate and p99 latency, then 10%, 50%, 100%. New features ship dark behind flags. Schema changes follow expand-and-contract, so every release works with the previous schema and we can roll back the code at any step."
