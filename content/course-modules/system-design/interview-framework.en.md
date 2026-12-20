A design interview usually lasts 45–60 minutes. Without a plan it's easy to spend 20 minutes on one database table and never reach the interesting parts. A repeatable framework keeps you moving and shows the interviewer that you can structure ambiguity.

## The seven steps

| Step | Time (45 min) | Output |
| --- | --- | --- |
| 1. Clarify requirements | 5 min | a short list of features in scope, users, non-functional goals |
| 2. Estimate | 3–5 min | QPS, storage, bandwidth, read/write ratio |
| 3. Define the API | 3–5 min | the main endpoints or messages |
| 4. Model the data | 3–5 min | entities, keys, access patterns |
| 5. High-level design | 10 min | boxes and arrows for the main flows |
| 6. Deep dives | 10–15 min | 2–3 components examined in detail |
| 7. Wrap up | 3–5 min | bottlenecks, failures, monitoring, what you'd do next |

The timing is a guide, not a law. If the interviewer pulls you into a deep dive early, follow them: they are telling you what they want to evaluate.

## 1. Clarify requirements

Ask before you draw. Good questions:

- Who are the users and how do they use it (mobile, web, API clients)?
- What are the 3–5 core features? What is explicitly out of scope?
- How many users, how much data, how fast does it grow?
- What matters most: latency, consistency, availability, cost?
- Are there special constraints: regions, regulations, real-time, offline use?

Write the answers down where both of you can see them. You'll refer back to them when justifying decisions.

## 2. Estimate

Rough numbers tell you which problems are real. 50 writes per second fit on one PostgreSQL server; 500,000 writes per second don't. See the estimation lecture for the method. Round aggressively and say your assumptions out loud.

## 3. Define the API

A few endpoints anchor the rest of the discussion:

```text
POST /v1/urls            { longUrl, customAlias? }  -> { shortUrl }
GET  /{alias}                                       -> 301/302 redirect
GET  /v1/urls/{alias}/stats                         -> { clicks, ... }
```

Mention authentication, pagination and idempotency keys where they matter.

## 4. Model the data

List the entities and, more importantly, the **access patterns**: "get a URL by alias", "list a user's URLs by creation date". Access patterns decide the keys, the indexes and often the type of database.

## 5. High-level design

Draw the main path of each core feature end to end: client → DNS/CDN → load balancer → service → cache → database, plus async paths through queues and workers. Keep it simple first. A design that works for the stated load and can evolve is better than a maze of services.

## 6. Deep dives

Pick (or let the interviewer pick) the hardest parts and go deep:

- the hot path at peak load: caching, sharding, replication;
- a tricky algorithm: ID generation, ranking, matching drivers to riders;
- consistency: what happens when two users book the last seat;
- failures: a node, a zone or a dependency goes down.

For each, present options, compare them, and **choose**. "It depends" is only a good answer when followed by "…and here, because of X, I'd pick Y".

## 7. Wrap up

Summarise the design in a minute, then show maturity:

- bottlenecks and how you'd scale the next 10×;
- single points of failure and how you removed them;
- monitoring and alerting: which metrics tell you the system is healthy;
- what you skipped and would revisit (security, cost, analytics).

## Habits that make the difference

- **Think out loud.** Silence gives the interviewer nothing to evaluate.
- **State assumptions.** "I'll assume 100M daily users; tell me if that's off."
- **Start simple, then scale.** One server first, then show what breaks and why you add each component.
- **Justify every box.** If you can't say why a component is there, remove it.
- **Use numbers.** "A Redis node handles ~100k ops/s, so three shards cover our peak."
- **Check in.** "Shall I go deeper on the feed generation or on storage?"
