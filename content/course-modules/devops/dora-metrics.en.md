How do you know whether DevOps is working? The research group **DORA** (DevOps Research and Assessment) found a few metrics that separate strong teams from weak ones.

## Four key metrics

| Metric | Question it answers | Kind |
| --- | --- | --- |
| **Deployment frequency** | How often do we release to production? | speed |
| **Lead time for changes** | How long from commit to production? | speed |
| **Change failure rate** | What share of deployments cause a failure? | stability |
| **Time to restore service** (MTTR) | How long to recover from a failure? | stability |

Top teams deploy on demand, several times a day, with lead times under a day, few failed changes and recovery within an hour.

The key finding: **speed and stability are not a trade-off**. Teams that release more often also break less, because small changes are easier to test, review and roll back.

## Computing them

Say a team made 40 deployments in 20 working days, 4 of them caused an incident, and recoveries took 10, 20, 30 and 60 minutes:

```text
deployment frequency = 40 / 20            = 2 per day
change failure rate  = 4 / 40             = 10 %
time to restore      = (10+20+30+60) / 4  = 30 minutes
```

For lead time prefer the **median** over the average: one change stuck for a month would hide the typical value.

## Batch size: the lever

All four metrics improve when changes become **smaller**:

- a 50-line pull request gets reviewed today, a 2000-line one "next week";
- one change per deployment makes the culprit obvious;
- rolling back one change doesn't remove nine good ones.

## Using metrics well

- Measure a **team or service over time**, never individual people.
- Don't turn a metric into a target: "10 deployments a day!" produces empty deployments. This is **Goodhart's law**.
- Look at speed and stability metrics together.

In the next practice you will compute these numbers from a deployments table, the way a real dashboard does.
