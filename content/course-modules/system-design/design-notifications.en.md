A notification system sends messages to users across channels (push, email, SMS, in-app) on behalf of many internal services: "your order shipped", "new login from Berlin", "weekly digest". It's mostly about reliable, deduplicated, user-respecting delivery at scale.

## 1. Requirements

**Functional**

- Internal services request notifications: to a user (or segment), of a type (transactional, security, marketing), with a template and data.
- Channels: mobile push (APNs, FCM), email, SMS, in-app inbox, possibly webhooks.
- User preferences: opt-in/out per channel and category, quiet hours, language.
- Scheduling (send at 9:00 local time), bulk campaigns.
- Delivery tracking: sent, delivered, opened, failed.

**Non-functional**

- Transactional and security notifications: fast (seconds) and reliable; never lost.
- Marketing: high volume, can be slower, must respect limits.
- No duplicates (a double "payment received" SMS erodes trust); at-least-once internally with dedup.
- Scale: say 1 B notifications/day, bursts of 100 k/s during campaigns.

## 2. API

```text
POST /v1/notifications
{
  "idempotencyKey": "order-9001-shipped",
  "userId": "u42",
  "type": "order_shipped",          // maps to category, priority, templates per channel
  "data": { "orderId": "9001", "eta": "2026-12-22" },
  "channels": ["push", "email"]     // optional; defaults by type
}
→ 202 { notificationId }
```

## 3. High-level design

```text
Services ─► Notification API ─► validate, dedup (idempotency key), persist request
                               ─► Kafka topics by priority (critical / transactional / bulk)
          ─► Router/workers: load user prefs + contact info, apply rules (opt-out, quiet hours,
             rate limits, channel selection), render template per channel & locale
          ─► channel queues: push │ email │ sms │ in-app
          ─► channel senders ─► providers (APNs/FCM, SES/SendGrid, Twilio, …)
Provider callbacks (delivered, bounced, opened) ─► status store ─► analytics
```

## 4. Key components

**Priority isolation.** Separate topics/queues and worker pools for critical (2FA codes, security alerts), transactional and bulk. A 50-million-email campaign must never delay a one-time password.

**Preferences and contact store.** User → device tokens (many per user), emails, phone numbers, verified flags, preferences per category/channel, locale, time zone. Cached aggressively; changes take effect quickly (unsubscribe must be honoured).

**Templates.** Versioned templates per type, channel and locale, with variables; rendered by workers; previews and testing for product teams.

**Rules engine.** Drop if opted out (except legally required notices); delay to the end of quiet hours; collapse or digest (10 likes → "Ann and 9 others liked your post"); per-user frequency caps (max N marketing pushes per day).

**Channel senders.** Respect each provider's rate limits and batching APIs; handle invalid tokens (remove them), bounces and complaints (suppress the address); retry transient failures with backoff; **fail over** to a secondary provider on outages.

## 5. Reliability and dedup

- The API persists the request before acknowledging (or writes to Kafka with `acks=all`).
- Workers are idempotent: a dedup record per `(notificationId, channel)` is checked before sending and written after; providers that support idempotency keys get one.
- Retry transient failures; dead-letter permanent ones; alert on DLQ growth and on provider error rates.
- Exactly-once delivery to a phone isn't possible; aim for "at least once internally, deduplicated, rarely duplicated externally".

## 6. Scheduling and campaigns

- Scheduled notifications are stored with a due time; a scheduler (time-bucketed table or delayed queue) releases them; per-user local time means releasing in time-zone waves.
- Campaigns expand a segment (millions of users) in batches, throttled to provider limits, with progress tracking and a kill switch.

## 7. In-app inbox

A per-user list of notifications (wide-column store, partitioned by user), with unread counts cached; delivered live over the app's WebSocket/SSE if connected.

## 8. Wrap up

Bottlenecks: provider rate limits (queue and throttle per provider), campaign bursts (separate pools), preference lookups (cache). Metrics: end-to-end latency per priority, success rate per channel/provider, duplicate rate, opt-out rate (too many notifications annoy users), queue lag per priority.
