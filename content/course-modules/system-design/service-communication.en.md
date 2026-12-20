Once a system has several services, how they find and call each other, and how clients reach them, becomes a design topic of its own.

## Synchronous versus asynchronous calls

| | Synchronous (HTTP, gRPC) | Asynchronous (queues, events) |
| --- | --- | --- |
| Caller waits | yes | no |
| Coupling in time | both must be up | consumer can be down for a while |
| Latency | adds up along the call chain | caller fast, effect later |
| Consistency | immediate answer | eventual |
| Good for | queries, user-facing reads, operations that need an answer now | side effects, notifications, long work, fan-out |

Availability multiplies along synchronous chains: five services at 99.9% each, called in sequence, give ~99.5%. Keep synchronous chains short (ideally one or two hops on the user's critical path) and move everything else to async.

## API gateway

A single entry point in front of the services:

- routing (`/orders/*` → order service), TLS termination;
- authentication (validate the JWT once), coarse authorisation, API keys;
- rate limiting, quotas, request size limits, WAF;
- request/response transformation, protocol translation (REST → gRPC);
- caching, compression, CORS, observability (access logs, trace IDs).

Keep business logic out of the gateway, or it becomes a monolith that every team must change. Examples: Kong, Apigee, AWS API Gateway, Azure API Management, Envoy-based gateways.

## Backend for Frontend (BFF)

A separate, thin server-side layer per client type (web, iOS, Android, partners), owned by the team that builds that client. It aggregates calls to several services into one response shaped for its screens, and handles client-specific concerns (auth flows, payload sizes). GraphQL servers often play this role.

## Service discovery

Instances come and go (autoscaling, deploys), so their addresses can't be hard-coded.

- **Server-side discovery**: clients call a stable address (a load balancer or Kubernetes Service), which knows the healthy instances.
- **Client-side discovery**: clients ask a registry (Consul, Eureka, etcd) and balance themselves.
- **DNS-based**: Kubernetes DNS names (`orders.prod.svc.cluster.local`), cloud private DNS.

Health checks keep registries accurate.

## Service mesh

A **sidecar proxy** (Envoy) next to every service instance intercepts all traffic; a control plane (Istio, Linkerd, Consul Connect) configures them. The mesh handles, without code changes:

- **mTLS** and service identity, authorisation policies between services;
- retries, timeouts, circuit breaking, outlier detection;
- traffic shifting (canary 5% → 50% → 100%), mirroring, fault injection;
- uniform metrics and distributed tracing.

Cost: extra latency per hop (sub-millisecond), more moving parts, operational expertise. Worth it with many services and strict security; overkill for five.

## API contracts and versioning between services

- Define contracts (OpenAPI, Protobuf, AsyncAPI); generate clients.
- Evolve compatibly; use **consumer-driven contract tests** (Pact) to catch breaking changes before deploy.
- Never share a database as an integration mechanism.

## Avoiding chatty designs

- Fetch in bulk (`GET /products?ids=1,2,3`) rather than N calls.
- Cache reference data locally (event-carried state).
- Parallelise independent calls; set deadlines for the whole request and propagate them.
- Aggregate in a BFF close to the services, not on a mobile network.

## Request context

Propagate across every hop: a **trace context** (W3C `traceparent`), the authenticated identity (or a token exchanged for a narrower one), a **deadline** (remaining time budget), and an idempotency key where relevant.

## Typical layout

```text
Clients ─► CDN/WAF ─► API gateway ─► BFFs ─┬─► Order service ─► Orders DB
                                            ├─► Catalog service ─► Catalog DB + search
                                            └─► User service ─► Users DB
                       services ⇄ Kafka (events) ; service mesh for mTLS, retries, telemetry
```
