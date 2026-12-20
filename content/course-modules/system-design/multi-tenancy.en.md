Most B2B products are multi-tenant: one system serves many customer organisations (tenants), each of which must see only its own data and get fair performance. "Design a SaaS for…" questions hinge on how you isolate tenants.

## Isolation models

| Model | Data | Compute | Pros | Cons |
| --- | --- | --- | --- | --- |
| **Pool** (shared everything) | shared tables with a `tenant_id` column | shared | cheapest, simplest to operate, easy onboarding | noisy neighbours, every query must filter by tenant, harder per-tenant restore and compliance |
| **Bridge** (shared compute, separate schemas or databases) | a schema or database per tenant | shared | stronger data isolation, per-tenant backup/restore | many databases to migrate and monitor |
| **Silo** (dedicated stack) | dedicated | dedicated | strongest isolation, custom versions or regions, clear cost | expensive, operational sprawl |

Real products mix them: pooled for the long tail of small tenants, silos for enterprise customers who pay for them (or for regulated data). The **tier** of a tenant decides its placement.

## Enforcing data isolation

A missing `WHERE tenant_id = ?` is a data breach. Defence in depth:

- Resolve the tenant once, from the authenticated token (not from a request parameter the user controls), and carry it in the request context.
- Data access layer adds the tenant filter automatically (global query filters in ORMs).
- **Row-level security** in the database (PostgreSQL RLS policies on `tenant_id = current_setting('app.tenant')`) as a backstop.
- Put `tenant_id` first in primary keys and indexes: `(tenant_id, order_id)`; it also makes tenant-scoped queries fast.
- Per-tenant encryption keys (envelope encryption) for sensitive data; crypto-shredding on offboarding.
- Tests that try cross-tenant access, and audits.

## Noisy neighbours

One tenant's import job or traffic spike must not slow everyone down.

- **Rate limits and quotas per tenant** (requests, storage, API calls, concurrent jobs).
- **Fair scheduling** of background work: a queue per tenant or weighted fair queuing, so one tenant's 1M-row import doesn't starve others.
- **Resource isolation**: separate worker pools or priority classes for large tenants.
- **Sharding by tenant**, with the ability to move a hot tenant to its own shard (a tenant directory makes this possible).

## Cells

A **cell** is a complete, independent copy of the stack (services + databases) serving a subset of tenants. A thin routing layer maps tenant → cell.

- Limits the blast radius: a bad deploy or overload hits one cell.
- Scales by adding cells; each cell stays within tested limits.
- Enables per-region cells for data residency.

## Tenant-aware everything

- **Configuration and customisation**: feature flags per tenant, custom fields (EAV, JSON columns), per-tenant workflows.
- **Observability**: tag metrics, logs and traces with `tenant_id` to answer "is it slow for everyone or only for Acme?". Watch metric cardinality.
- **Billing and metering**: record usage events per tenant (API calls, storage, seats) into a metering pipeline.
- **Onboarding/offboarding**: automated provisioning (create schema, keys, DNS), data export, deletion with proof.
- **Data residency**: tenants pinned to a region; routing by tenant.
- **Migrations**: schema changes rolled out across thousands of tenant databases gradually, with the code supporting both versions during rollout.

## Identity

- Tenants bring their own identity provider (SSO via SAML/OIDC); map external groups to roles.
- Tokens carry the tenant ID; services validate it on every request.
- Admin "impersonation" for support must be audited and consented.

## Interview template

"Small and medium tenants share a pooled PostgreSQL cluster sharded by `tenant_id`, with row-level security as a backstop and tenant-scoped rate limits. Enterprise tenants can be placed in dedicated cells, in their chosen region. A tenant directory maps tenants to cells and shards, so we can move a growing tenant without downtime. All telemetry is tagged by tenant, and usage events feed billing."
