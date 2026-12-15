Security isn't a feature you add at the end. It is a set of properties of your system that attackers try to break, and a set of habits that keep them intact. This course looks at them through the eyes of a Dynamics 365 developer: the model-driven app in the browser, Power Pages sites, Dataverse, plug-ins and the integrations around them.

## The CIA triad

| Property | Means | Broken by, in a Dynamics project |
| --- | --- | --- |
| **Confidentiality** | only the right people read the data | a portal table permission with Global scope, a client secret in Git |
| **Integrity** | data changes only in allowed ways | a plug-in that trusts a price sent by the browser, a stolen admin session |
| **Availability** | the system works when it's needed | a runaway flow that hits API limits, a deleted environment |

Two more properties often join them: **authenticity** (we know who did it) and **non-repudiation** (they can't deny it later). Auditing serves both.

## Authentication, authorisation, accounting

- **Authentication** answers "who are you?": Microsoft Entra ID signs users and applications in.
- **Authorisation** answers "what may you do?": security roles, teams, sharing and column security in Dataverse, web roles and table permissions in Power Pages.
- **Accounting** answers "what did you do?": the audit log, the activity log in Microsoft Purview, Application Insights.

A bug in any one of them is a security bug. Most real incidents are authorisation bugs: the user is who they say they are, but the system lets them do too much.

## Attack surface

The attack surface is every place where untrusted input enters the system. For a typical solution:

- the model-driven app: forms, form scripts, HTML web resources, PCF controls, ribbon commands;
- a Power Pages site: anonymous pages, forms, the portal Web API, Liquid templates, file uploads;
- the Dataverse Web API and the SDK, used by integrations and by anyone with a token;
- plug-ins and custom APIs that run on messages anyone with the right privilege can send;
- Power Automate flows, Azure Functions, Logic Apps, webhooks and Service Bus queues;
- people: admins, makers, support staff and their accounts.

Reducing the surface is often the cheapest control: disable what you don't use, keep anonymous pages few, and don't expose a custom API that nobody calls.

## Principles

- **Least privilege.** Every user, team and application user gets the smallest role that does the job. An integration that creates leads doesn't need System Administrator.
- **Defence in depth.** Several independent layers. A hidden field on the form is UX; the security role and column security are the controls; auditing tells you if they failed.
- **Fail secure.** When a check can't decide (the token can't be validated, the configuration is missing), deny.
- **Never trust the client.** Everything from the browser can be changed: hidden fields, disabled buttons, JavaScript validation, request bodies. The server (Dataverse, a plug-in, an Azure Function) decides.
- **Secure by default.** New tables, pages and endpoints start closed and are opened on purpose.
- **Zero trust.** Verify explicitly every time (identity, device, location), use least privilege, and assume breach: design so that one stolen account doesn't open everything.
- **Keep it simple.** Complex security models (dozens of overlapping roles, sharing everywhere) hide mistakes.

## Shared responsibility

In Dynamics 365 online Microsoft runs the datacentres, the servers, the network, patching, the encryption of storage and the platform's own code. You own:

- who has access: users, licences, security groups, guest accounts, application users;
- how they are authorised: roles, business units, teams, column security, Power Pages permissions;
- everything you build: plug-ins, scripts, web resources, flows, custom connectors, integrations;
- environment settings: auditing, IP firewall, DLP policies, session timeouts, CSP;
- your data: what you store, how long you keep it, who exports it.

A secure platform with a badly configured solution is an insecure system.
