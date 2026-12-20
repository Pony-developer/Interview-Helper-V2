Asynchronous messaging decouples the part of the system that produces work from the part that does it. It's how designs absorb spikes, run slow tasks in the background, and let services react to each other without direct calls.

## Why go asynchronous

- **Responsiveness**: the API returns as soon as the work is recorded; resizing images or sending emails happens later.
- **Load levelling**: a queue absorbs a burst of 50,000 requests a second; workers drain it at their own pace.
- **Decoupling**: the producer doesn't know who consumes, or how many consumers exist; a consumer can be down for a while without losing work.
- **Reliability**: failed work is retried; poison messages are set aside.
- **Fan-out**: one event, many independent reactions (billing, email, analytics, search index).

The cost: eventual consistency, harder debugging, duplicates and ordering to handle, one more system to operate.

## Two families

### Message queues (brokers)

RabbitMQ, Amazon SQS, Azure Service Bus, ActiveMQ.

- Messages are **deleted once acknowledged**: each message is processed by one consumer of a queue (competing consumers).
- Rich routing (RabbitMQ exchanges: direct, topic, fanout), per-message acknowledgement, visibility timeouts, delayed messages, priorities, **dead-letter queues**.
- Great for **task distribution**: jobs, commands, work items.

### Event logs (streams)

Apache Kafka, Amazon Kinesis, Azure Event Hubs, Redpanda, Apache Pulsar.

- An **append-only, partitioned log**. Messages stay for a retention period (days, forever) regardless of consumption.
- Consumers track their own **offset**; several **consumer groups** read the same events independently; a consumer can **replay** from any point.
- **Ordering within a partition**; partitions are the unit of parallelism (at most one consumer per partition per group).
- Huge throughput (sequential disk I/O, batching, zero-copy).
- Great for **event streams**: business events, change data capture, logs, metrics, event sourcing, stream processing.

| | Queue | Log |
| --- | --- | --- |
| After consumption | deleted | kept until retention |
| Consumers | compete for messages | each group reads everything |
| Replay | no (except DLQ) | yes, from any offset |
| Ordering | per queue at best, weakened by retries | per partition |
| Typical throughput | thousands–tens of thousands msg/s per queue | hundreds of thousands–millions msg/s per cluster |
| Best for | jobs, commands, RPC-like work | events, pipelines, integration, analytics |

## Kafka concepts you should be able to explain

- **Topic** split into **partitions**; each partition is replicated (replication factor 3) with a leader.
- **Producer** picks the partition by key hash (same key → same partition → ordered) or round robin without a key. `acks=all` waits for in-sync replicas.
- **Consumer group**: partitions are distributed among the group's consumers; adding consumers beyond the partition count doesn't help. **Rebalancing** happens when consumers join or leave.
- **Offsets** are committed to Kafka; committing after processing gives at-least-once.
- **Retention** by time or size, or **log compaction** (keep the latest value per key, good for changelogs).
- **Lag** = latest offset − committed offset: the key health metric.

## Patterns

- **Work queue**: API enqueues a job; N workers process; scale workers on queue depth.
- **Publish/subscribe**: one event, many subscribers (topic exchange, SNS → SQS fan-out, Kafka consumer groups).
- **Request/reply over messaging**: a reply-to queue and correlation ID; rarely better than plain RPC.
- **Priority queues**: separate queues per priority, or broker priorities, so urgent work isn't stuck behind a backlog.
- **Delayed / scheduled messages**: retries with delay, reminders.
- **Competing consumers with partition affinity**: per-key ordering with parallelism (Kafka keys, Service Bus sessions, SQS FIFO message groups).

## Backpressure and capacity

If producers outpace consumers for long, the backlog grows without bound. Monitor lag and age of the oldest message, autoscale consumers, and when that's not enough, apply **backpressure**: slow or reject producers (429), shed low-priority work, or buffer to cheaper storage. A queue delays the problem of insufficient capacity; it doesn't solve it.

## Sizing example

Order events: 2,000/s average, 10,000/s peak, 2 KB each → 20 MB/s at peak. A Kafka partition comfortably handles ~10 MB/s of writes, and a consumer instance processes ~500 events/s. So: at least 20 partitions for consumer parallelism (10,000 / 500), say 32 for growth, replication factor 3, 7 days of retention: 2,000 × 2 KB × 86,400 × 7 ≈ 2.4 TB × 3 replicas ≈ 7.3 TB of disk.
