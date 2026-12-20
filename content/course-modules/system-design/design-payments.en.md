A payment system moves money between customers, merchants and the platform, usually through external payment service providers (PSPs) such as Stripe, Adyen or a bank. It's the case study where **correctness beats everything**: no double charges, no lost money, a full audit trail.

## 1. Requirements

**Functional**: pay for an order (card, wallet); refunds; payouts to merchants (marketplace); payment status visible to customers and merchants; reconciliation with PSPs and banks.

**Non-functional**: **exactly-once effects** (never charge twice, never lose a payment); strong consistency of balances; auditability (every change traceable); security and compliance (PCI DSS: don't store card data, tokenise); availability matters, but correctness wins when they conflict. Volume is modest compared with social apps: say 1,000 payments/s peak.

## 2. High-level design

```text
Checkout ─► Payment API (idempotency key) ─► Payment service ─► Payments DB (state machine)
                                               │
                                               ├─► PSP adapter(s) ─► Stripe / Adyen / bank  (card data tokenised client-side)
                                               │       ◄── webhooks (async results)
                                               ├─► Ledger service ─► double-entry ledger (append-only)
                                               └─► outbox ─► Kafka ─► order service, notifications, analytics
Reconciliation jobs ◄── PSP settlement reports, bank statements
Payout service ─► scheduled transfers to merchants
```

## 3. The payment state machine

```text
CREATED → AUTHORIZING → AUTHORIZED → CAPTURING → CAPTURED → (REFUNDING → REFUNDED)
                ↘ FAILED          ↘ VOIDED
```

- Every transition is persisted in a transaction together with an outbox event.
- Unknown outcomes (timeouts) stay in an intermediate state (`AUTHORIZING`) and are resolved by retrying with the same idempotency key, by querying the PSP, or by webhooks, never by guessing.

## 4. Idempotency end to end

1. The client generates an **idempotency key** per checkout attempt; retries reuse it.
2. The payment API stores `key → request hash, response` (unique constraint). A repeat returns the stored response; a different payload with the same key is rejected.
3. Calls to the PSP carry an idempotency key derived from the payment ID, so a retried authorisation doesn't create a second charge.
4. Webhooks are deduplicated by the PSP's event ID; handlers are idempotent (state machine transitions only move forward).

## 5. The ledger

Balances are never a single mutable number. Use **double-entry bookkeeping**: each transaction is a journal entry with lines on accounts whose amounts **sum to zero**.

```text
Customer pays 25.00 for an order, platform fee 0.75:
  customer_wallet (or PSP clearing)  -25.00
  merchant_payable                    +24.25
  platform_revenue                     +0.75
```

- The ledger is **append-only**: corrections are new entries (a refund reverses the lines), never updates.
- Balances = sum of lines per account (materialised and cached, but derivable).
- A **trial balance** (sum of everything) is always zero; any other value is a bug alarm.
- Amounts are **integers in minor units** (cents) with a currency; never floating point.

You'll implement an idempotent double-entry ledger in the practice.

## 6. Reconciliation

Systems drift: a webhook is lost, a PSP reports a chargeback, a bank settles a different amount. Daily (and intraday) jobs compare:

- internal payments ↔ PSP transaction reports;
- PSP settlement ↔ bank statements;
- ledger ↔ payments table.

Mismatches are auto-fixed when unambiguous, otherwise queued for finance operations. Reconciliation is what makes the system trustworthy despite at-least-once messaging and external failures.

## 7. Other deep dives

- **Security**: card data captured by the PSP's hosted fields/SDK, so your servers only see tokens (reduces PCI scope); secrets in a vault; strict access and audit to payment admin tools.
- **Fraud**: a risk scoring step before authorisation (rules + ML), 3-D Secure for risky transactions.
- **Multiple PSPs**: routing by cost, success rate, region; failover when one is down (careful: a timeout at PSP A doesn't mean the charge didn't happen).
- **Payouts**: batch jobs move `merchant_payable` to bank transfers, with holds for disputes.
- **Currency**: store the currency on every amount; FX conversion recorded as explicit ledger entries with the rate used.

## 8. Wrap up

Principles: idempotency everywhere, explicit state machines, append-only double-entry ledger, outbox for events, reconciliation as a safety net, strong consistency for balances. Metrics: authorisation success rate per PSP, payments stuck in intermediate states, reconciliation mismatches, refund latency.
