Dynamics 365 rarely lives alone: an ERP, a website, a data warehouse and Azure Functions all talk to it. And the same solution runs in DEV, TEST and PROD with different settings. These are the patterns that keep both under control.

## Custom API: a Facade and a Command

When an external system or a client script needs a business operation ("approve this quote", "recalculate the credit limit"), don't make it do five Web API calls in the right order. Define a **Custom API**, a message of your own (`contoso_ApproveQuote`) with typed input and output parameters, backed by a plug-in:

- to the caller it's a **Facade**: one call, one name, the business rules on the server;
- in the SDK it's a **Command** like any other: `service.Execute(new OrganizationRequest("contoso_ApproveQuote") { ["QuoteId"] = id })`, usable from the Web API, Power Automate and JavaScript;
- it runs inside a transaction, and its security is checked like any other message.

## Events out: Publish-Subscribe

To tell other systems that something happened ("an order was won"), register an **asynchronous step** that posts the execution context to a **service endpoint**: Azure Service Bus, Event Hubs or a webhook. Dynamics publishes, any number of subscribers read from the queue or topic at their own pace. That's **Publish-Subscribe**, the cross-system version of Observer:

- the user's save doesn't wait for the ERP, and an ERP outage doesn't block sales;
- the queue keeps messages until the subscriber is back;
- a new subscriber doesn't need any change in Dynamics.

Prefer this to a synchronous plug-in that calls an external HTTP API: that one makes the user wait, holds the database transaction open, and fails the save when the other system is down.

## Retry, with the server's timing

Clients that call Dataverse at volume hit the **service protection limits**: the number of requests, the combined execution time and the concurrent requests per user within a sliding window. Over the limit, the server answers with an error (HTTP 429 in the Web API) and a **Retry-After** value. The client should:

1. **wait the Retry-After time** and retry: the server knows when capacity frees up;
2. for other transient failures (timeouts, dropped connections) without such a hint, wait with **exponential backoff**: 1 s, 2 s, 4 s…;
3. stop after a **maximum number of attempts** and report the failure;
4. **never retry business errors** ("Account name is required"): they fail the same way every time.

The modern `ServiceClient` (Microsoft.PowerPlatform.Dataverse.Client) already retries throttled requests; with raw HTTP you write the policy yourself, or use a library such as Polly. Retrying is only safe if the operation is **idempotent**, which is why integrations use upsert with alternate keys. You'll write such a policy in the practice.

To be throttled less: batch with `ExecuteMultipleRequest`, use a few parallel threads rather than many, and spread the load across several application users when it's legitimate.

## Configuration: environment variables

A URL, a feature switch or a team id differs between environments. Hard-coding it means a code change for every deployment. Options:

| Where | Good for | Note |
|---|---|---|
| **Environment variables** (solution component) | URLs, numbers, JSON settings, switches | definition in the solution, a value per environment; readable from plug-ins, flows, canvas apps |
| Environment variable of type **secret** | API keys, passwords | the value lives in **Azure Key Vault**, not in Dataverse |
| **Unsecure / secure configuration** of a plug-in step | per-step settings of one plug-in | passed to the plug-in's constructor; secure config isn't exported with the solution |
| A custom **settings table** | settings business users edit themselves | read with a cache, keyed by name, never by a hard-coded GUID |

Read configuration **once**, in one class (`ConfigurationReader`), not with `RetrieveMultiple` scattered across the code: the configuration source becomes a detail you can swap or fake in tests.

## Feature flags

An environment variable of type yes/no is a simple **feature flag**: deploy the code switched off, turn it on per environment when the business is ready, switch it off again without a redeploy if something goes wrong.

## Where does the logic go?

| Requirement | Put it in |
|---|---|
| Show, hide, set required on the form | Business rule or form script |
| A rule that must hold for every channel (UI, import, API) | Synchronous plug-in (PreValidation / PreOperation) |
| Follow-up work the user shouldn't wait for | Asynchronous plug-in or Power Automate |
| An operation other systems call | Custom API |
| Telling other systems about changes | Service Bus / webhook, asynchronous |
| Long or heavy processing | Azure Function triggered from a queue |

## Remember

Custom APIs as facades, asynchronous publish-subscribe instead of synchronous calls out, retries that honour Retry-After with backoff and idempotent upserts, and settings in environment variables or Key Vault rather than in code.
