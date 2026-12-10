Everything breaks sooner or later. Strong teams differ not in having no incidents, but in how they go through them and what they learn.

## During an incident

```text
 detect ─► declare ─► MITIGATE ─► find the cause ─► fix ─► learn
```

**First restore service, then look for the cause.** The most common mistake is spending an hour reading logs while users suffer, though a rollback takes two minutes.

Ways to mitigate: roll back, turn off a feature flag, add copies, switch to the second zone, turn off a non-essential function, limit the traffic.

The first question is always: **"What has changed recently?"** Most incidents come after a deployment or a change of configuration.

## Roles

| Role | Does |
| --- | --- |
| **Incident commander** | coordinates and decides; doesn't fix anything personally |
| **Engineers** | investigate and fix |
| **Communications** | informs customers and managers, so engineers aren't disturbed |

One chat channel, one timeline. Update the status every 30 minutes, even if it's "no news yet".

## Severity

| | Example | Reaction |
| --- | --- | --- |
| **SEV1** | the site is down, data loss | everyone, immediately, at night too |
| **SEV2** | payments work for half of customers | the on-call engineer, immediately |
| **SEV3** | a report is slow | in working hours |

## Blameless postmortem

After the incident a document is written, without a search for the guilty. "Olena dropped the table" is not a cause. The cause is "the system let one person delete a production table with one command". Punish people, and next time they'll keep silent.

1. **Summary and impact**: what, how long, how many users.
2. **Timeline** with minutes.
3. **Causes**: use the "5 whys".
4. What went well, what badly, where we were lucky.
5. **Actions**, each with an owner and a date. Without them the postmortem is useless.

```text
 The site was down. Why? → The database ran out of connections.
 Why? → The new version didn't close them.
 Why? → It wasn't noticed in tests.  Why? → There is no load test.
 Why? → It was never considered necessary.   ← this is what we fix
```

## On-call without burnout

Rotation of at least 5–6 people, a second person for backup, runbooks, pay for duty, and a rule: every night call becomes a task so that it doesn't repeat. Routine manual work (**toil**) should take less than half of an engineer's time.

## Metrics

MTTD (time to detect), MTTA (to acknowledge), **MTTR** (to restore). Improving detection is often easier than preventing.
