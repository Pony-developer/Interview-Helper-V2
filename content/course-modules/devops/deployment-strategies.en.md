How do you replace a running version with a new one without hurting users? There are a few classic ways, and you should be able to compare them.

| Strategy | How | Downtime | Cost | Rollback |
| --- | --- | --- | --- | --- |
| **Recreate** | stop the old, start the new | yes | × 1 | slow |
| **Rolling** | replace copies one by one | no | a bit more | medium |
| **Blue/green** | a full second environment, then switch | no | × 2 | instant |
| **Canary** | 5 % of users, then 25 %, 100 % | no | a bit more | fast, few affected |

## Blue/green

```text
              ┌──► BLUE  v1  (live)
 balancer ────┤
              └──► GREEN v2  (being tested)      …then the switch is flipped
```

**Good**: the new version is tested in real conditions, rollback is one switch. **Bad**: twice the machines for a while, and one database serves both.

## Canary

Named after the canaries in coal mines. The new version gets a small share of traffic; its errors and latency are **compared with the old version's**. If all is well the share grows, otherwise it returns to zero. Argo Rollouts and Flagger automate the comparison.

Needs good monitoring and enough traffic: with ten requests an hour, 5 % tells you nothing.

## Feature flags

A flag separates **deployment** (the code is on the servers) from **release** (users see it):

```js
if (flags.isEnabled("new-checkout", user)) return <NewCheckout />;
return <OldCheckout />;
```

- turn a feature on for employees, then 1 %, then everyone;
- turn it off in a second without deploying;
- merge unfinished work to main without fear (trunk-based development).

The price: old flags pile up. Delete each once the feature is fully released.

**A/B testing** looks similar but has another aim: not "does it work?" but "which variant sells better?".

## Shadow traffic

Real requests are copied to the new version and its answers are thrown away. Excellent for checking performance; careful that the copy doesn't send emails or charge cards.

## Before and after

- **Smoke test**: after deployment check the two or three main actions.
- **Watch** the error rate and latency for 10–15 minutes.
- **Automatic rollback** by those metrics is better than a person with a button.
- **Don't deploy what you can't watch**: Friday evening isn't forbidden by law, but ask who will be at the keyboard.
