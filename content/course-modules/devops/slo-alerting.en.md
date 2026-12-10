"The site must always work" isn't a goal: 100 % costs infinitely much and isn't needed. Users won't notice the difference between 99.99 % and 100 %: their own Wi-Fi fails more often.

## SLI, SLO, SLA

| | What | Example |
| --- | --- | --- |
| **SLI** (indicator) | what we **measure** | share of requests without errors |
| **SLO** (objective) | our **goal** | 99.9 % over 30 days |
| **SLA** (agreement) | a **promise to the client**, with penalties | 99.5 %, or we refund money |

The SLA is always looser than the SLO: you should notice trouble before you have to pay.

## What the nines mean

| Availability | Downtime per month (30 days) | Per year |
| --- | --- | --- |
| 99 % | 7.2 hours | 3.65 days |
| 99.9 % | 43 minutes | 8.8 hours |
| 99.95 % | 22 minutes | 4.4 hours |
| 99.99 % | 4.3 minutes | 53 minutes |

If a request passes five services in turn, each with 99.9 %, then together: 0.999⁵ ≈ **99.5 %**.

## The error budget

A goal of 99.9 % means **0.1 % of errors are allowed**. That's a budget which can be spent:

```text
 10,000,000 requests a month × 0.1 % = 10,000 errors allowed
```

- Budget left → release boldly, experiment.
- Budget spent → stop features, work on reliability.

This ends the eternal quarrel between "release faster!" and "don't touch, it works!": a number decides.

**Burn rate** shows how fast the budget is being spent: 1 means exactly by the end of the period, 14 means a monthly budget will be gone in two days. Alerting on a fast burn rate is the best kind of alert.

## Good alerts

> **Alert on symptoms, not causes.**

| Bad | Good |
| --- | --- |
| CPU above 80 % | users get errors |
| a pod restarted | p95 above 1 s for ten minutes |
| disk 70 % full | the disk will fill within 4 hours |

Every alert that wakes a person must be:

1. **Urgent**: can't wait till morning.
2. **Actionable**: there is something to do.
3. **With a runbook**: instructions for a sleepy engineer.

Otherwise it's a ticket or a graph. Too many alerts cause **alert fatigue**: people stop reading them and miss the real one.
