Dynamics 365 lives in the Microsoft cloud, so its integrations usually live in **Azure**. Here are the services a CRM developer meets, and how to choose.

## The hierarchy

```text
 Tenant (the company, Entra ID)
  └─ Management group
      └─ Subscription            ← billing and limits
          └─ Resource group      ← things that live and die together
              └─ Resource        ← function, database, vault
```

Usually dev and prod are different subscriptions. Deleting a resource group deletes everything in it.

## Where to run code

| Service | Choose when |
| --- | --- |
| **Functions** | reacting to events: a message in a queue, a timer, a Dataverse webhook |
| **App Service** | an ordinary web application or API that's always on |
| **Container Apps** | a container, scaling to zero, without Kubernetes |
| **Logic Apps** | connecting systems with few lines of code; the "big brother" of Power Automate |
| **AKS** | many services and a team that knows Kubernetes |

## Functions: how they're billed

| Plan | Cold start | Good for |
| --- | --- | --- |
| **Flex Consumption** | short, can be removed | most new applications |
| **Premium** | none | constant load, private networks |
| **Dedicated** (App Service) | none | when there is an App Service already |

A **cold start** is the delay while a sleeping function wakes up. It matters for an API that a person waits for, and doesn't for a queue.

## Why a queue between Dataverse and the ERP

```text
 Dataverse ──► Service Bus queue ──► Function ──► ERP
                    │
                    └──► dead-letter queue (after 10 failures)
```

1. A synchronous plug-in has 2 minutes and holds a transaction. Writing to a queue takes milliseconds.
2. If the ERP is down, messages wait rather than vanish.
3. A spike is smoothed out.

Dataverse can send messages to Service Bus without code: register a **service endpoint** with the Plug-in Registration Tool.

Messages may be delivered **twice**, so the function must be idempotent. Watch the dead-letter queue: an alert if it isn't empty.

## Deployment slots

App Service and Premium Functions have **slots**: a second copy with its own address.

```bash
az webapp deployment slot swap -g shop -n shop-api --slot staging --target-slot production
```

Deploy to `staging`, warm it up, check, swap. It's blue/green in one command; swap back to roll back. Settings that must not move (a database address) are marked as *slot settings*.

## Application Insights

Azure's APM: requests, errors, dependencies and traces from a running application. Connect it from day one. Dataverse can also send its telemetry (plug-ins, API calls) there: Power Platform admin center → *Data export*.
