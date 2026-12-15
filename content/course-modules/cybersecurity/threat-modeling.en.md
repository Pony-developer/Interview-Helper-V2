Threat modelling is thinking like an attacker before the attacker does, while changes are still cheap. You don't need a special tool: a diagram, a list of questions and an hour with the team.

## Four questions

1. **What are we building?** Draw the data flow: who sends what to whom.
2. **What can go wrong?** Walk every arrow and every box through STRIDE.
3. **What are we going to do about it?** Mitigate, transfer, accept or avoid each threat.
4. **Did we do a good job?** Review the model when the design changes, and test the mitigations.

## The diagram

A data flow diagram has four kinds of elements: **external entities** (users, other systems), **processes** (a plug-in, an Azure Function), **data stores** (Dataverse tables, Blob storage, Key Vault) and **data flows** between them. The most important line on it is the **trust boundary**: where data crosses from a less trusted zone into a more trusted one.

```text
[Customer browser] --(HTTPS, anonymous form)--> [Power Pages site]
        ================ trust boundary ================
[Power Pages site] --(portal Web API, contact's web roles)--> [Dataverse]
[Dataverse] --(PostOperation plug-in)--> [Azure Service Bus] --> [Azure Function] --> [ERP]
[Sales user browser] --(model-driven app, Entra ID token)--> [Dataverse]
```

Every arrow that crosses a boundary needs: authentication of the sender, validation of the data, and authorisation of the action.

## STRIDE

| Threat | Violates | Dynamics example | Typical control |
| --- | --- | --- | --- |
| **S**poofing | authenticity | someone uses a leaked client secret of an application user | certificates or managed identity, Conditional Access, rotation |
| **T**ampering | integrity | the browser sends a changed discount to a custom API | recalculate on the server, validate in a plug-in |
| **R**epudiation | non-repudiation | "I never deleted that account" | auditing on the table, logs kept outside the reach of the actor |
| **I**nformation disclosure | confidentiality | an error message shows the stack trace and the FetchXML | generic messages, details only in the trace |
| **D**enial of service | availability | an anonymous form floods Dataverse with records | CAPTCHA, rate limits, WAF |
| **E**levation of privilege | authorisation | a plug-in runs as SYSTEM and creates records the user can't | run in the user's context, check privileges |

## Rating the risk

Score each threat by **likelihood** and **impact** (for example 1 to 5) and multiply. The number isn't science, but it sorts the list and starts the right conversation. A mitigated threat keeps a **residual** risk. Decide for each one:

- **Mitigate**: add a control (most threats).
- **Avoid**: remove the feature (do we really need anonymous file upload?).
- **Transfer**: insurance, or a managed service that takes the risk.
- **Accept**: written down, with an owner and a date to look again.

## When to do it

At design time of a new integration, portal or custom API; when a trust boundary changes (a new anonymous page, a new external system); and after an incident. Keep the model in the repository next to the solution, so the next developer finds it.
