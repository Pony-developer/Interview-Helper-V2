How reliable should a system be, and when should someone be woken up? Service level objectives turn these into numbers that engineering and the business agree on.

## SLIs: measure what users feel

A **service level indicator** is a ratio of good events to valid events, measured as close to the user as possible (load balancer logs, client telemetry):

| User journey | SLI |
| --- | --- |
| API availability | share of requests not answered with 5xx (or timeouts) |
| API latency | share of requests faster than 300 ms |
| Data freshness | share of minutes in which the dashboard data is < 5 min old |
| Pipeline correctness | share of records processed without error |
| Durability | share of stored objects readable |

Prefer "share of requests under X ms" to "p99 < X": it composes into an error budget naturally.

## SLOs: the target

An **SLO** is a target for an SLI over a window: "99.9% of checkout requests succeed over 28 days". Choose it from user expectations and business cost, not from what the system happens to do now. 100% is never the right target: it forbids change and costs infinitely.

**SLA**: the external contract, with penalties; set it looser than the SLO.

## Error budgets

`error budget = 1 − SLO`. With 99.9% over 30 days and 10 million requests, you may fail 10,000 requests (or have ~43 minutes of total outage).

The budget is a decision tool:

- Budget left → ship features, run experiments, do risky migrations.
- Budget exhausted → freeze risky changes, prioritise reliability work.
- It aligns product and SRE: reliability is a feature with a price.

## Alerting on symptoms, not causes

Page humans only when **users are affected or will be soon**. "CPU 90%" isn't a page if latency is fine; "error budget burning fast" is.

**Burn rate** = how fast you consume the budget relative to the SLO window. A burn rate of 1 uses exactly the whole budget in the window; 14.4 uses 2% of a 30-day budget in one hour.

A common multi-window policy:

| Severity | Burn rate | Long window | Short window | Action |
| --- | --- | --- | --- | --- |
| Page | 14.4 | 1 hour | 5 minutes | wake someone up |
| Page | 6 | 6 hours | 30 minutes | wake someone up |
| Ticket | 1 | 3 days | 6 hours | fix during work hours |

The short window makes the alert stop quickly once the problem is fixed.

## Good alert hygiene

- Every page is **actionable** and urgent, with a **runbook** link.
- Few alerts: alert fatigue makes people ignore real ones.
- Cause-based alerts (disk filling up, certificate expiring in 14 days, queue lag growing) become **tickets** or lower-urgency notifications, not pages, unless they predict imminent user impact.
- Review alerts after incidents: which fired, which should have, which were noise.

## Incident response, briefly

- Clear roles: incident commander, communications, operations.
- First **mitigate** (roll back, fail over, shed load, toggle a feature off), then find the root cause.
- Communicate status to users (status page) and stakeholders.
- **Blameless post-mortem**: timeline, impact, contributing factors, action items with owners. Systems fail; the question is what made the failure possible and how to make it less likely or less harmful.

## Capacity planning

- Track saturation metrics and growth; forecast when you'll hit limits (CPU, storage, connection pools, partition throughput).
- Load-test key paths to known multiples of peak (2–3×) before launches.
- Keep headroom for failure: with 3 zones, each must be able to absorb the traffic of a lost zone (run at ≤ ~66% capacity).

## Interview phrasing

"Our SLOs: 99.95% of checkout API requests succeed and 95% complete under 400 ms over 28 days, measured at the load balancer. We alert on multi-window burn rates; anything else becomes a ticket. When the error budget is spent, the team pauses feature launches and invests in reliability."
