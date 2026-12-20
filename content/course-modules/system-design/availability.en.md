Availability is the share of time a system does its job. Users don't care why it's down, so availability is a property of the **whole** request path, not of any single server.

## The nines

| Availability | Downtime per year | per month | per week |
| --- | --- | --- | --- |
| 99% ("two nines") | 3.65 days | 7.2 hours | 1.7 hours |
| 99.9% | 8.8 hours | 43 minutes | 10 minutes |
| 99.95% | 4.4 hours | 22 minutes | 5 minutes |
| 99.99% | 53 minutes | 4.3 minutes | 1 minute |
| 99.999% | 5.3 minutes | 26 seconds | 6 seconds |

Each extra nine costs roughly an order of magnitude more effort: redundancy everywhere, automated failover, careful deployments, multi-region setups. Pick the target the business needs.

## SLA, SLO, SLI

- **SLI** (indicator): a measured value, e.g. the share of successful requests, or of requests under 300 ms.
- **SLO** (objective): the target for an SLI over a window, e.g. 99.9% successful over 30 days. Internal.
- **SLA** (agreement): a contract with customers, with penalties (credits) when breached. Usually looser than the SLO so you have a buffer.

The SLO's complement is the **error budget**: 99.9% leaves 0.1% of requests (about 43 minutes a month) for failures, including risky deployments. The observability module goes deeper.

## Combining components

**In series** (the request needs all of them): multiply availabilities.

`A = A1 × A2 × … × An`. Three components at 99.9% each → 99.7%. Every dependency on the critical path lowers availability.

**In parallel** (the request succeeds if any of them works): the system fails only when all fail.

`A = 1 − (1 − A1) × (1 − A2) × …`. Two servers at 99% each → 1 − 0.01² = 99.99%.

This assumes independent failures. Real failures correlate: the same bad deploy, the same zone outage, the same expired certificate. That's why redundancy must cross **failure domains** (zones, regions, versions).

## Redundancy patterns

- **Active-active**: all copies serve traffic. Capacity isn't wasted and failover is just "stop sending to the dead one". Needs a way to share or partition state, and enough spare capacity (N+1 or N+2) to absorb a lost copy.
- **Active-passive** (hot, warm or cold standby): a standby takes over when the primary fails. Simpler for stateful systems like databases, but standby capacity sits idle and failover takes time (seconds for hot, hours for cold).
- **N+1 / N+2**: run one or two more instances than the peak needs, so losing one (or one during a deploy) doesn't overload the rest.

## Failover

Failover moves traffic or a role (e.g. the primary database) to a healthy copy. Its pieces:

1. **Detection**: health checks, heartbeats, timeouts. Too sensitive → false failovers; too slow → long outages.
2. **Decision**: who decides the primary is dead? Two nodes that both think they're primary (**split brain**) can corrupt data. Use a quorum or a consensus service (etcd, ZooKeeper, a cloud-managed control plane), and **fence** the old primary (revoke its lease or access) so it can't keep writing.
3. **Redirection**: update DNS, a virtual IP, service discovery or the client's connection string.
4. **Data**: with asynchronous replication the new primary may miss the last writes; decide whether that's acceptable (RPO).

## RTO and RPO

- **RTO** (recovery time objective): how long recovery may take.
- **RPO** (recovery point objective): how much data, measured in time, you may lose.

Synchronous replication gives RPO ≈ 0 at a latency cost; asynchronous replication or periodic backups give RPO of seconds to hours. Backups only count if you regularly **test restores**.

## Failure domains

| Domain | Typical failure | Mitigation |
| --- | --- | --- |
| Process / VM | crash, out of memory | multiple instances, restarts |
| Rack / host | power, switch | spread across hosts (anti-affinity) |
| Availability zone | datacentre outage | replicas in 2–3 zones |
| Region | large outage, disaster | multi-region (active-passive or active-active) |
| Deployment | bad release, config | canaries, gradual rollout, fast rollback |
| Dependency | third-party API down | timeouts, circuit breakers, fallbacks |

Most outages are caused by changes (deploys, config, certificates), not by hardware. Safe delivery is an availability feature.

## Graceful degradation

When something fails, serve a reduced experience instead of an error: show cached recommendations, hide the "trending" widget, accept orders and process payments later. Decide per feature what is essential.
