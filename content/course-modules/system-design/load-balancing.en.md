A load balancer spreads incoming traffic across a pool of servers, hides failed servers from clients, and gives the outside world one stable address. It's usually the first box after DNS in any design.

## Where load balancers appear

- Between clients and web servers (the "front door").
- Between internal services (often client-side balancing or a service mesh sidecar).
- In front of databases' read replicas, caches and other pools.
- Globally, across regions (DNS-based or anycast global load balancers).

## Layer 4 versus layer 7

| | L4 (transport) | L7 (application) |
| --- | --- | --- |
| Sees | IP addresses, ports, TCP/UDP | HTTP method, path, headers, cookies, gRPC methods |
| Can do | forward connections, very fast, protocol-agnostic | route by path/host, TLS termination, retries, compression, auth, rate limiting, canary by header |
| Cost | lower CPU, higher throughput | more CPU per request |
| Examples | AWS NLB, Azure Load Balancer, LVS | Nginx, Envoy, HAProxy (HTTP mode), AWS ALB, Azure Application Gateway |

A common setup: an L4 balancer or anycast address in front of a fleet of L7 proxies, which route to services.

## Algorithms

| Algorithm | How it picks | Good when |
| --- | --- | --- |
| Round robin | next server in order | servers are equal, requests similar |
| Weighted round robin | in proportion to weights | servers have different capacity, or a canary gets 5% |
| Least connections / least outstanding requests | the server with the fewest active requests | request durations vary a lot |
| Least response time | fastest recent responses (+ fewest connections) | heterogeneous latency |
| Random / power of two choices | pick two random servers, take the less loaded | large fleets, many balancers without shared state |
| IP hash / consistent hashing on a key | same key → same server | cache locality, sticky routing without cookies |

**Power of two choices** is worth knowing: picking the better of two random servers is almost as good as checking all of them, but needs no global view, so it works well when many independent balancers route to the same pool.

A good weighted round robin is **smooth**: with weights 5:1:1 it sends `a a b a c a a`, not `a a a a a b c`, so the heavier server doesn't get a burst.

## Health checks

- **Active**: the balancer calls `/healthz` every few seconds; after N failures it removes the server, after M successes it brings it back.
- **Passive** (outlier detection): the balancer notices errors or timeouts in real traffic and ejects the server for a while.
- Distinguish **liveness** ("the process is alive, don't restart it") from **readiness** ("ready for traffic": warmed up, dependencies reachable). A readiness check that calls the database can take the whole fleet out when the database blips, so keep checks shallow and deliberate.

## Connection draining and deployments

Before removing a server (deploy, scale-in), the balancer stops sending new requests and lets in-flight ones finish (draining, typically 30–300 s). Rolling, blue-green and canary deployments all rely on this.

## Sessions and stickiness

Sticky sessions (by cookie or IP) keep a user on one server. They help stateful legacy apps and WebSocket reconnects, but they unbalance load and lose state when a server dies. Prefer stateless servers.

## Avoiding the balancer as a single point of failure

- Run balancers in pairs or clusters (active-active with a shared virtual IP, or a managed cloud balancer that is redundant internally).
- Use DNS with several addresses or anycast so traffic reaches healthy balancer nodes.
- Spread backends across availability zones; the balancer itself must span zones.

## Global load balancing

To serve users from the nearest healthy region:

- **Geo-DNS / latency-based DNS**: answers vary by the user's location; failover is limited by DNS caching.
- **Anycast**: the same IP is announced from many locations; the internet routes users to the nearest one. CDNs and global front doors use it, so failover is fast.

## What to say in an interview

"Clients hit a global anycast front door with TLS termination and a WAF; it routes to the nearest region. In each region an L7 load balancer spreads requests across stateless app servers in three zones using least-outstanding-requests, with active health checks and connection draining for deploys."
