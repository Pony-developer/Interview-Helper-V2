The API is the contract between your system and its clients. Its style decides how clients fetch data, how the system evolves and how real-time updates reach users.

## REST

REST models the domain as **resources** addressed by URLs and manipulated with HTTP methods.

```text
GET    /users/42/orders?status=open
POST   /orders
GET    /orders/9001
PATCH  /orders/9001        { "status": "cancelled" }
DELETE /orders/9001
```

Strengths: simple, uses HTTP semantics (status codes, caching headers, methods), works with every tool and proxy, easy to cache at the CDN. Weaknesses: **over-fetching** (the endpoint returns more than the screen needs) and **under-fetching** (a screen needs five calls), and versioning a large surface takes discipline.

## GraphQL

Clients send a query describing exactly the fields they need; one endpoint returns them.

```graphql
query {
  user(id: 42) {
    name
    orders(first: 5, status: OPEN) { id total items { name } }
  }
}
```

Strengths: one round trip per screen, a typed schema, clients evolve independently, great for many different front ends (a BFF-like layer). Weaknesses: HTTP caching is harder (mostly POST to one URL), expensive or deeply nested queries need limits (query cost analysis, depth limits, persisted queries), and the **N+1 problem** in resolvers needs batching (DataLoader).

## gRPC

Remote procedure calls defined in Protocol Buffers, sent over HTTP/2.

```proto
service Orders {
  rpc GetOrder (GetOrderRequest) returns (Order);
  rpc WatchOrders (WatchRequest) returns (stream OrderEvent);
}
```

Strengths: compact binary encoding, generated clients in many languages, strict contracts, deadlines and cancellation, streaming in both directions. Weaknesses: browsers need gRPC-Web and a proxy, payloads aren't human-readable, and fewer generic tools understand it. Typical fit: **internal service-to-service** traffic.

## Comparing them

| | REST | GraphQL | gRPC |
| --- | --- | --- | --- |
| Transport | HTTP/1.1+, JSON | HTTP, JSON | HTTP/2, Protobuf |
| Contract | OpenAPI (optional) | schema (required) | .proto (required) |
| HTTP caching | excellent | hard | none |
| Best for | public APIs, CRUD, cacheable reads | varied clients, complex screens | internal low-latency calls, streaming |

Many real systems use **all three**: REST or GraphQL at the edge for apps and partners, gRPC between internal services.

## Real-time communication

When the server needs to tell the client something now:

| Technique | How it works | Good for | Limits |
| --- | --- | --- | --- |
| Short polling | client asks every N seconds | rare updates, simple | wasteful, delayed by up to N |
| Long polling | server holds the request until there's news or a timeout | moderate real-time, works everywhere | a request per message, reconnect overhead |
| Server-Sent Events | one long HTTP response streaming events server → client | notifications, live scores, dashboards, LLM token streams | one direction only, text |
| WebSocket | upgraded connection, full duplex | chat, collaboration, games | stateful connections to scale and balance |
| WebRTC | peer-to-peer media and data | calls, video | needs signalling, STUN/TURN servers |

Persistent connections change the architecture: a server holds hundreds of thousands of open sockets, load balancers must support long-lived connections, and you need a way to deliver a message to the server that holds the recipient's socket (a pub/sub layer, covered in the chat case study).

## Webhooks

For server-to-server notifications, the provider calls a URL the consumer registered. Design them with signatures (HMAC) so receivers can verify the sender, retries with backoff, idempotent handling on the receiver (duplicates will arrive), and a way to replay missed events.

## Choosing

- Public, cacheable, broad audience → **REST**.
- Many client types with different data needs → **GraphQL** (often as a gateway over services).
- Internal, high-throughput, polyglot services → **gRPC**.
- Server push, one direction → **SSE**; two directions, low latency → **WebSocket**.
- Integrations between companies → REST + **webhooks**.
