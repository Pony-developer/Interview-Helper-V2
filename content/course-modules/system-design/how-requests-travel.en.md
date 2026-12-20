Before a request reaches your service, it passes through several layers of networking. Knowing them explains where latency comes from, why connections are reused, and where you can put caches, proxies and security controls.

## The journey of `https://shop.example.com/cart`

1. **DNS resolution.** The browser asks a resolver for the IP address of `shop.example.com`. The answer may come from the browser cache, the OS cache, the ISP's resolver, or a walk from the root servers to `.com` to the domain's authoritative servers. Each answer has a **TTL** saying how long it may be cached.
2. **TCP connection.** A three-way handshake (SYN, SYN-ACK, ACK) costs one round trip.
3. **TLS handshake.** The client and server agree on keys and the server proves its identity with a certificate. TLS 1.3 needs one round trip (zero on resumption).
4. **HTTP request and response.** The request travels through load balancers and proxies to an application server and back.
5. **Rendering and follow-up requests** for scripts, styles and images, many of them from a CDN.

With a 100 ms round trip, steps 2–4 alone cost 300 ms on a fresh connection. That's why **connection reuse** (keep-alive, HTTP/2 multiplexing, connection pools between services) and **putting servers close to users** (CDNs, edge regions) matter so much.

## DNS in system design

- **Load distribution**: a name can return several addresses (round-robin DNS).
- **Geo-DNS / latency-based routing**: users get the address of the nearest region.
- **Failover**: health-checked DNS stops returning the address of a failed region, but clients cache answers for the TTL, so failover through DNS takes seconds to minutes.
- **Low TTLs** make changes fast but increase DNS traffic; high TTLs do the opposite.

## TCP versus UDP

| | TCP | UDP |
| --- | --- | --- |
| Connection | handshake, stateful | none |
| Delivery | reliable, ordered, retransmits | best effort, may lose or reorder |
| Flow and congestion control | yes | no (the application decides) |
| Typical use | HTTP/1.1, HTTP/2, databases, most APIs | DNS, video calls, games, QUIC (HTTP/3) |

## HTTP versions

- **HTTP/1.1**: text protocol, one request at a time per connection; browsers open ~6 connections per host. Keep-alive reuses connections.
- **HTTP/2**: binary framing, many concurrent **streams** over one connection, header compression (HPACK), server push (rarely used now). But a lost TCP packet stalls every stream: **head-of-line blocking** at the transport layer.
- **HTTP/3**: runs over **QUIC** on UDP. Streams are independent, so a lost packet only stalls its own stream; the handshake combines transport and TLS 1.3; connections survive a change of network (Wi-Fi → mobile).

## TLS

TLS provides confidentiality, integrity and server authentication. In system design, decide **where TLS terminates**:

- at the load balancer or CDN (simplest, lets it inspect and route by path or header), with plain HTTP or re-encrypted traffic inside;
- end to end to the service (needed for strict compliance or zero-trust networks), often with **mutual TLS** (mTLS) between services, usually handled by a service mesh.

## Proxies

- A **forward proxy** acts for clients (corporate egress, filtering).
- A **reverse proxy** acts for servers: TLS termination, routing, compression, caching, rate limiting, hiding internal topology. Nginx, Envoy, HAProxy and cloud load balancers are reverse proxies.
- An **API gateway** is a reverse proxy with API concerns: authentication, quotas, request transformation, versioning.

## The OSI layers you'll actually mention

| Layer | Examples | Why it matters |
| --- | --- | --- |
| L3 network | IP, routing | addressing, VPCs, subnets |
| L4 transport | TCP, UDP | L4 load balancers route by IP and port, very fast |
| L7 application | HTTP, gRPC, WebSocket | L7 load balancers route by path, header, cookie |

## Takeaways for designs

- Every new connection costs round trips; reuse connections and keep services that talk a lot close together.
- Put content near users: CDNs and multiple regions beat any optimisation of server code for far-away users.
- DNS is a powerful but slow-to-react tool for routing and failover.
- Choose where TLS ends and whether internal traffic must be encrypted.
