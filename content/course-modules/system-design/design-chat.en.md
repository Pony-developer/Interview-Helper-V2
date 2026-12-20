A chat system (one-to-one and group messaging) tests real-time delivery over persistent connections, message ordering, storage of huge append-only data, and presence.

## 1. Requirements

**Functional**: 1:1 and group chats (up to, say, 500 members); send text (media via links to object storage); delivery to online users in real time; offline users get messages when they reconnect (plus a push notification); message history; delivered/read receipts; online presence; multiple devices per user.

**Non-functional**: low delivery latency (< 200 ms within a region); no message loss once acknowledged; order preserved within a conversation; high availability; end-to-end encryption may be required.

## 2. Estimates

- 500 M DAU, 40 messages/user/day → 20 B messages/day ≈ 230 k/s average, ~1 M/s peak.
- 100 bytes average → 2 TB/day of message data (before replication); history kept for years → petabytes: a wide-column store.
- Concurrent connections: maybe 200 M at peak; one server holds ~100–500 k WebSocket connections → ~1,000 connection servers.

## 3. Protocol and API

- Clients keep a **WebSocket** (or MQTT) connection to a chat gateway server; messages and events flow both ways on it.
- Messages carry a **client message ID** (for idempotent retries) and get a server-assigned, per-conversation **sequence number** or a time-ordered message ID.

```text
→ send { clientMsgId, conversationId, body }
← ack  { clientMsgId, messageId, seq }
← message { conversationId, messageId, seq, senderId, body, sentAt }
→ read { conversationId, upToSeq }
GET /v1/conversations/{id}/messages?before=<seq>&limit=50   (history, over HTTPS)
```

## 4. Data model

```text
messages:  PK (conversation_id) | CK (message_id DESC) | sender_id | body | created_at
conversations / members: conversation_id → member list; user_id → conversation list (inbox)
user_state: per user per conversation: last delivered seq, last read seq
```

A wide-column store (Cassandra/ScyllaDB/HBase) fits: writes are appends, reads are "latest N messages of a conversation", one partition per conversation (bucket by month for very long-lived groups).

## 5. High-level design

```text
Client ⇄ WebSocket ⇄ Chat gateway (stateful: holds connections)
                        │ send
                        ▼
                    Chat service ─► Message store (Cassandra)
                        │ fan out to recipients
                        ▼
              Session registry (user → gateway server, Redis)
                        │
           online? ─► pub/sub (Redis / Kafka / internal RPC) ─► recipient's gateway ─► push over WebSocket
           offline? ─► push notification service (APNs/FCM)
```

Message flow:

1. Sender's gateway receives the message, the chat service assigns `seq`, **persists** it, then acks the sender (now it can't be lost).
2. For each recipient device, look up which gateway holds its connection in the **session registry**; publish to that gateway (each gateway subscribes to its own channel).
3. The recipient's gateway pushes the message; the client acks delivery; the server updates delivery state (for "delivered" ticks).
4. Offline recipients get a push notification; when they reconnect, they **sync** everything after their last seen `seq` per conversation.

## 6. Deep dives

**Ordering.** Clocks across devices can't be trusted; the server assigns a monotonically increasing `seq` per conversation (e.g. from the partition owner, or a Snowflake ID with conversation-level sequencing). Clients sort by `seq` and detect gaps (request missing ranges).

**Delivery guarantees.** At-least-once delivery from server to device (retries until acked) + client dedup by `messageId`. Sender retries use the same `clientMsgId` so the server dedups.

**Group fan-out.** For small groups, fan out per recipient at send time. For very large groups/channels, store once and let clients pull (like celebrity posts in feeds), with notifications batched.

**Multiple devices.** The registry maps user → set of connected devices; each device tracks its own sync cursor.

**Presence.** Clients send heartbeats (every ~30 s); presence service stores `user → last_seen` with TTL in Redis; "online" if heartbeat is recent. Publish presence changes only to users who have the conversation open or are friends, and throttle them, since presence fan-out can exceed message volume.

**Gateway failures and deploys.** A gateway crash drops its connections; clients reconnect (with jittered backoff) to another server via the load balancer and sync from their cursors. No message is lost because messages are persisted before delivery.

**End-to-end encryption.** With E2EE (Signal protocol), the server stores and routes only ciphertext; it can't search messages or render previews, and key management per device becomes part of the design.

**Media.** Upload to object storage via pre-signed URL, send a message with the object reference; thumbnails generated asynchronously; CDN for downloads.

## 7. Wrap up

Bottlenecks: number of persistent connections (scale gateways horizontally, use efficient event-loop servers), message write rate (partitioned wide-column store), presence fan-out (throttle and scope), hot group chats (pull model). Metrics: send-to-deliver latency, undelivered backlog, connection count per gateway, reconnect rate.
