Integrations move data across trust boundaries: out of Dataverse to Azure and other systems, and back in. Each direction has its own risks.

## Dataverse → your service

Dataverse can push events through **service endpoints**: webhooks (HTTPS to your URL), Azure Service Bus queues or topics, and Event Hubs. The payload is the full execution context, which often contains personal data.

**Webhooks.** The registration supports three authentication options: a key sent as `code` in the query string (**WebhookKey**, the Azure Functions convention), custom **HTTP headers**, or **query string** values. Whatever you choose, the receiver must:

1. **Authenticate** the call: check the key or header, compare it in constant time, keep the value in Key Vault, rotate it. An anonymous HTTP trigger that "nobody knows the URL of" is open to anyone who finds it in a log or a browser history.
2. **Validate** the message: expected `MessageName` and `PrimaryEntityName` only; reject everything else.
3. **Reject stale events** using `OperationCreatedOn` (with a small tolerance) to limit replays. In the JSON body dates look like `/Date(1506384247000)/`, so convert them first.
4. **Be idempotent**: after a 502, 503 or 504 Dataverse tries once more, and people restart failed system jobs, so the same event may arrive twice. Deduplicate by `CorrelationId` + record + message, or make the processing naturally idempotent.
5. **Answer fast** and queue the work: after 60 seconds the call fails. Any other error isn't retried at all, so an event can also be **lost**: use Service Bus when every event matters.
6. **Expect a cut payload**: above 256 KB Dataverse sends the `x-ms-dynamics-msg-size-exceeded` header and leaves out `InputParameters` and the images. Read the record back instead of assuming that a missing field is empty.

**Service Bus.** The endpoint authenticates with a **SAS key** stored in the registration. Use a SAS policy with **Send** rights only on that one queue or topic, and rotate it. The consumers read with their own identities (managed identity with the Azure Service Bus Data Receiver role), not with a shared root key.

## Your service → Dataverse

- Authenticate as an **application user** with a minimal role (module 5); prefer managed identity or certificates over client secrets.
- If the service acts **for a user** (a portal backend, a Teams app), use the on-behalf-of flow so Dataverse applies that user's roles, instead of doing everything with a powerful application user and filtering results yourself.
- Respect **service protection limits** (429 responses, `Retry-After`): retry with backoff, don't hammer.
- Expose your own APIs (Azure Functions, API Management) with Entra ID authentication, token validation as in the identity module, and rate limits.

## Outbound calls from plug-ins and flows: SSRF

When server code fetches a URL that a user controls (a `websiteurl` column, an "import from URL" feature, a webhook URL in a config record), the user chooses where your server sends requests. That is **server-side request forgery**: the request may reach internal addresses, cloud metadata endpoints, or other systems with your server's credentials attached.

Defences:

- don't fetch user-supplied URLs if you can avoid it;
- otherwise, allow-list hosts, require `https:`, resolve and reject private and link-local addresses, disable redirects or re-check every redirect, limit size and time;
- never forward your own tokens or keys to a URL that came from data.

## Data in transit and at rest outside Dataverse

- HTTPS only, TLS 1.2+, certificate validation on.
- Storage accounts, SQL databases and queues used by integrations: private endpoints or firewall rules, managed identity access, encryption, no public blob containers.
- Logs and dead-letter queues contain payloads: protect and expire them like the data itself.

## Inbound data is untrusted too

Data that comes **back** from an ERP, a web form or a partner API is input: validate types and lengths, and remember that a value written into a Dataverse text column will later be shown in forms, web resources and portals, where it must be encoded on output.
