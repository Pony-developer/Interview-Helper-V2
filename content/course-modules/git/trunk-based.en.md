In **trunk-based development** everyone integrates into a single branch (the trunk, `main`) very often: at least daily, ideally several times a day. Branches, if used at all, live for hours, not weeks.

```text
main ──●──●──●──●──●──●──●──●──●──●──►
         \/    \/       \/            tiny branches merged within a day
```

## Why

- **Merge pain disappears**: conflicts are small because nobody drifts far from main.
- **Continuous integration** is real: CI tests the combined code many times a day, not once at the end of a sprint.
- **Fast feedback** and the ability to release at any moment.

The DORA research behind "Accelerate" found trunk-based development to be one of the practices that predict high delivery performance.

## What it requires

**Feature flags.** Unfinished work is merged but switched off:

```csharp
if (featureFlags.IsEnabled("NewCreditLimitCheck"))
    ValidateCreditLimitV2(account);
else
    ValidateCreditLimit(account);
```

The code ships dark and is enabled per environment or per user when ready. In Dynamics 365 the flag can be an environment variable or a configuration record. Remove flags once a feature is fully on, or they become debt.

**Automated tests and fast CI.** If main breaks several times a day, everyone is blocked. A green build on every merge is non-negotiable.

**Small changes.** Large features are split into safe steps: add the new table, then the plug-in behind a flag, then the form, then switch it on ("branch by abstraction" for big refactorings).

**Code review that keeps up**: small PRs reviewed within hours, or pair programming.

## Releasing

- Deploy main continuously; or
- cut a release from a commit or a short-lived `release/x.y` branch, fix in main and cherry-pick into the release branch if needed.

## Trunk-based vs Git Flow

| | Trunk-based | Git Flow |
|---|---|---|
| long-lived branches | main | main, develop |
| feature branch lifetime | hours | days to weeks |
| unfinished work | behind feature flags | on feature branches |
| releases | any time from main | release branches, scheduled |
| fits | continuous delivery, SaaS | versioned products, several supported versions |

Neither is "modern" or "legacy"; they optimise for different release models. Many teams sit in between: short feature branches, PRs to main, release branches only when a version must be stabilised.
