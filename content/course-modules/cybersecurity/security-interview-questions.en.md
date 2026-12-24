Security questions in a Dynamics 365 interview rarely ask for definitions alone. They ask what you would **do**. A strong answer names the threat, the control, where the control runs (client or server), and how you would check it.

## Fundamentals

**Authentication vs authorisation?** Authentication proves who you are (Entra ID sign-in, MFA). Authorisation decides what you may do (security roles, table permissions). Most incidents are authorisation bugs in custom code.

**What is least privilege, and how do you apply it in Dataverse?** Every user and application user gets the smallest role that does the job: custom roles composed of small parts, User or Business Unit depth unless more is needed, one application user per integration, no System Administrator for integrations or daily work.

**What's on the OWASP Top 10 that matters most for us?** Broken access control (portal permissions, plug-ins running as SYSTEM, custom APIs without a privilege), misconfiguration (auditing off, open registration, detailed errors), injection (XSS in web resources and Liquid, FetchXML/OData concatenation), and supply chain (old libraries in web resources and PCF).

## Dynamics web client

**Is hiding a field with JavaScript a security measure?** No. It's UX. Data is still available through the Web API, views, Advanced Find and exports. Use column security, roles and server-side validation.

**How do you prevent XSS in an HTML web resource?** Parse URL parameters with `URLSearchParams` and validate them; render with `textContent`/`createElement`; encode for the context when building strings; sanitise real HTML with DOMPurify; no `eval` or inline handlers, so the page works under CSP.

**Where do you keep an API key a form script needs?** Not in the script. Move the call to the server (a custom API or Azure Function) that reads the key from Key Vault; the script calls that.

## Power Pages

**How does a portal decide what a customer can see?** Web roles of the contact, and table permissions with scopes Global, Contact, Account, Self and Parent; plus column and page permissions. In the classic model the site checks them itself; with enhanced authorization (2026) they are mapped to Dataverse users, roles and record filters, and Dataverse enforces them.

**A customer reports they can see another company's cases. What do you check first?** Permissions on `incident` assigned to their web roles (especially Authenticated Users), looking for a Global scope or a wrong relationship in an Account/Contact scope; then the Web API site settings and any Liquid `fetchxml` that might show data. Contain first: remove the permission or make the site private.

**How do you protect the portal Web API?** Enable it only for needed tables, list fields explicitly (`*` stopped working in September 2026), rely on table and column permissions, keep the anti-forgery token, and add WAF rate limits.

**Millions of records leaked from Power Pages sites in 2026. Was it a platform bug?** According to the published analyses, no: the Anonymous Users role had Read on sensitive tables and the Web API was on. I'd check exactly that combination first, from a browser that isn't signed in, and turn off anonymous access to Dataverse where the site doesn't need it.

## Server side

**What's the difference between `UserId` and `InitiatingUserId`?** `UserId` is who the plug-in runs as (possibly a different user set on the step); `InitiatingUserId` is who triggered the operation. Use the initiating user for authorisation decisions and auditing.

**When is `CreateOrganizationService(null)` acceptable?** Rarely: for a specific write the caller isn't allowed to make but the business rule requires (an audit or counter record), never driven by input that chooses which record to read or change.

**How do you secure a custom API?** `ExecutePrivilegeName` with a privilege only the right roles have, validation of every parameter, returning only data the caller may see, and `AllowedCustomProcessingStepType` set to restrict third-party steps.

**How do you secure a webhook receiver?** Authentication key or header from Key Vault compared in constant time, allow-list of messages and tables, timestamp checks, idempotency, quick acknowledgement and queuing.

## Identity and secrets

**How should an Azure Function authenticate to Dataverse?** Managed identity (or a certificate), mapped to an application user with a minimal custom role. No user names and passwords, no long-lived secrets in app settings.

**What happens to secure vs unsecure plug-in configuration in a solution export?** Unsecure is exported; secure isn't, and only system administrators can read it. For secrets, prefer environment variables backed by Key Vault.

**A secret leaked to Git. Your steps?** Revoke and rotate immediately, check sign-in and audit logs for use, clean history, add push protection, move to managed identity.

**What is device code phishing, and why doesn't MFA stop it?** The attacker starts a sign-in on their own device and persuades the victim to enter the code on the real Microsoft page. The victim passes MFA honestly, and the attacker gets the tokens. Block the device code flow with Conditional Access, require compliant devices, and watch for new devices and unusual sign-ins.

## AI agents

**What is indirect prompt injection?** Instructions hidden in data that an agent reads: a case description, an e-mail, a web page. The model can't reliably tell data from commands, so a filter helps but doesn't solve it. The real limit is what the agent is *able* to do.

**A Copilot Studio agent answers customers and can update cases. How do you secure it?** Run the tools with the user's credentials, not the maker's. Give it few and narrow tools. Check the record and the values in a custom API or a plug-in. Ask a person to confirm refunds, deletions and outgoing messages. Limit connectors with data policies, and log every tool call.

**Does a Dataverse MCP server bypass security roles?** No, it works with the rights of the signed-in user. The risk is that an agent uses *all* the rights of that user, quickly and at the wrong suggestion. So connect it with an account that has little, start with read-only work in a development environment, and allow only known clients.

## Supply chain

**An npm package used by your PCF control was compromised yesterday. What do you do?** Find out from lock files whether the bad version was ever installed, on a developer's machine or in the pipeline. If so, treat every secret on that machine as leaked and rotate it. Pin a clean version, rebuild, redeploy. Then prevent it: `npm ci`, a minimum release age, no install scripts, and a pipeline without long-lived secrets.

## Operations

**How would you know someone exported all contacts?** Activity logging to Microsoft Purview (read and export operations), with a Sentinel rule on bulk exports; Dataverse auditing alone only records changes.

**What do you never log?** Passwords, tokens, secrets, full card numbers, national ids, full personal records.

## How to answer well

- Start with the risk in one sentence, then the control, then where it runs.
- Prefer **server-side** and **platform** controls over clever code.
- Mention **verification**: how you'd test it (as each persona, with direct API calls) and how you'd notice if it broke (audit, alerts).
- Say "I would check the documentation for the exact setting" when you're unsure of a name: interviewers value judgement over memorised menus.
