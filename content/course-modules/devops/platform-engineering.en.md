"You build it, you run it" sounds good, until every developer has to know Docker, Kubernetes, Terraform, Prometheus and Vault just to launch one small service. This is called **cognitive load**, and platform engineering was born to lower it.

## The idea

A **platform team** builds an internal product for developers. Its users are colleagues, its measure of success: do they use it of their own free will?

```text
 developers ─► portal / CLI / template
                    │   self-service: no tickets, no waiting
                    ▼
       ┌──────────────── platform ─────────────────┐
       │ pipelines │ environments │ monitoring     │
       │ databases │ secrets      │ access         │
       └───────────────────────────────────────────┘
                    │
              cloud, Kubernetes
```

## The golden path

A supported, documented, well-trodden way to do a usual thing. "I want a new service" → a form with three fields → in ten minutes there's a repository with a working pipeline, Dockerfile, dashboard and alerts.

It's a **path, not a cage**: you may leave it, but then you look after yourself.

| Without a platform | With a platform |
| --- | --- |
| A ticket "give me a database", three days | a button, five minutes |
| Copying another team's pipeline | a template that's updated for everyone |
| "Who owns this service?" | a catalogue |
| Security checks each team separately | built into the template |

## Tools

- **Backstage** (by Spotify), Port: a portal and catalogue of services.
- **Argo CD**, Crossplane, Terraform modules: under the hood.
- Reusable workflows and Helm charts: the cheapest "platform", and often it's enough.

## Team Topologies

| Type of team | What it does |
| --- | --- |
| **Stream-aligned** | delivers value to customers |
| **Platform** | makes the first ones faster |
| **Enabling** | teaches for a few weeks and goes away |
| **Complicated subsystem** | a narrow, hard area (search, video) |

## How it's measured

- Time from "I want a service" to production.
- Time until a new colleague's **first deployment**. Good: the first day.
- The share of teams on the golden path.
- DORA metrics of the teams that use it.
- A survey: "how easy is it to deploy?"

## Mistakes

1. **Building a platform for five developers.** Take a ready one (Vercel, Heroku, Cloud Run).
2. **"If we build it, they'll come."** Without talking to users nobody will.
3. **A compulsory platform.** People go round it.
4. Renaming the ops team "platform" and leaving the tickets.
