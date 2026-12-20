"Should this be microservices?" comes up in almost every design interview. The mature answer weighs team structure, deployment independence and operational cost, not fashion.

## The monolith

One deployable unit containing all the features, usually with one database.

- **Pros**: simple development, testing, debugging and deployment; in-process calls are fast and reliable; transactions across features are easy; refactoring across modules is one commit.
- **Cons**: as the codebase and team grow, changes collide; one bad deploy takes everything down; the whole thing scales as one unit; a single technology stack; build and test times grow.

Most successful products started as monoliths, and many large companies still run big monoliths happily.

## The modular monolith

A monolith with strong internal boundaries: modules per business capability (orders, billing, catalogue), each owning its tables, communicating through explicit interfaces (or in-process events), with rules enforced by tooling (architecture tests, package visibility).

It keeps the operational simplicity of one deployable while preparing the seams along which services could later be extracted. For many teams it's the right end state, not just a stepping stone.

## Microservices

Many small services, each owning one business capability and **its own data**, deployed independently, communicating over the network.

**Pros**

- Teams own services end to end and deploy without coordinating with everyone (the main reason).
- Independent scaling: scale the search service, not the whole app.
- Fault isolation (if done well): a recommendations outage doesn't stop checkout.
- Technology freedom per service.

**Cons**

- Distributed systems problems: network failures, latency, partial failures, eventual consistency, distributed transactions (sagas).
- Operational overhead: CI/CD per service, service discovery, observability (tracing is mandatory), security between services, versioned APIs.
- Data is scattered: reporting and cross-service queries need events, replicas or a warehouse.
- Easy to get wrong: a **distributed monolith** (services that must be deployed together, chatty synchronous chains, a shared database) has the costs of both and the benefits of neither.

## When microservices make sense

- Many teams (say, more than 3–5) working on one product and blocking each other.
- Parts with very different scaling, availability or security needs.
- Clear, stable domain boundaries.
- A platform for deployment, observability and service-to-service security already exists or is affordable.

Conway's law: systems mirror the communication structure of the organisations that build them. Service boundaries should match team boundaries.

## Finding boundaries: domain-driven design

- Identify **bounded contexts**: areas where a model and its language are consistent ("customer" means different things to billing and support).
- Split by **business capability** (orders, payments, inventory), not by technical layer (a "database service" is a smell).
- A service should own its data and be able to do most of its work without synchronous calls to others.
- Aggregate boundaries mark transaction boundaries: what must change atomically belongs together.

## Migrating: the strangler fig

Don't rewrite. Put a routing layer (gateway or proxy) in front of the monolith, extract one capability at a time into a new service, route its traffic there, and remove the old code. Data migration (via CDC or dual writes with reconciliation) is usually the hardest part.

## Other styles worth naming

- **Serverless (functions)**: no servers to manage, scales to zero and to bursts, pay per use; watch cold starts, execution limits, vendor lock-in and costs at constant high load. Great for event handlers, glue, spiky workloads.
- **Cell-based architecture**: the whole stack is replicated in independent cells, each serving a subset of customers, to limit the blast radius of failures and bad deploys.
- **Event-driven services**: services react to events rather than calling each other (previous module).

## Interview framing

"I'll start with a modular monolith split into orders, catalogue, payments and users modules with separate schemas. If the organisation grows or catalogue traffic needs independent scaling, those modules are the seams for extracting services. Payments might be extracted early because of PCI scope and different availability requirements."
