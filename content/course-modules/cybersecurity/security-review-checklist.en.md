Use this checklist before a release, in code review, or when you join a project and want to know where the risks are. Each line is a question; a "no" is a finding.

## Identity and access

- [ ] Every integration uses its **own application user** with a **custom role**, not System Administrator.
- [ ] Integrations authenticate with **managed identity or certificates**; any client secret is in Key Vault, has an expiry and an owner.
- [ ] No legacy user-name/password connection strings anywhere.
- [ ] The environment has a **security group**; guests are reviewed; admins use PIM and phishing-resistant MFA.
- [ ] Custom roles avoid Organization-level Delete, broad Assign/Share and "Act on Behalf of Another User" unless justified.
- [ ] Sensitive columns are protected by **column security**, not by forms.

## Model-driven app and web resources

- [ ] No secrets, keys or internal URLs with credentials in JavaScript, HTML or PCF bundles.
- [ ] No `innerHTML`/`.html()`/`document.write` with data; parameters parsed with `URLSearchParams` and validated.
- [ ] No `eval`, `new Function`, string timers, inline handlers; the app works with **CSP enforced**.
- [ ] Third-party libraries are packaged in the solution, pinned and up to date.
- [ ] Business rules that matter (limits, required data, approvals) are enforced on the **server**.
- [ ] Ribbon actions call custom APIs with an **execute privilege**.
- [ ] Solution checker runs in the pipeline with no critical findings.

## Power Pages

- [ ] No table permission with **Global** scope except public, read-only data.
- [ ] **Authenticated Users** has only what every registered contact may have.
- [ ] Web API enabled only for needed tables, with explicit `fields`.
- [ ] Every user value in Liquid uses `escape`; no internal data printed for debugging.
- [ ] Registration is invitation-only or protected (confirmation, CAPTCHA); local authentication is off.
- [ ] Security headers (CSP, frame options, nosniff) are set; CORS is off or exact.
- [ ] WAF on, with rate limits for forms and sign-in; custom errors on, detailed errors off.
- [ ] The Power Pages security scan has no open high findings.

## Plug-ins, custom APIs and integrations

- [ ] Plug-ins use the caller's service by default; every SYSTEM call is justified and not steerable by input.
- [ ] Validation of important data runs in PreValidation/PreOperation; `Target` values aren't blindly trusted.
- [ ] Queries are built with QueryExpression or escaped FetchXML; OData filters are built safely.
- [ ] Exceptions shown to users contain no internals; traces contain no secrets or personal data.
- [ ] Secrets come from Key Vault-backed environment variables or secure configuration.
- [ ] Webhook receivers authenticate, validate messages, reject stale events and are idempotent.
- [ ] Outbound calls go to allow-listed HTTPS hosts; user-supplied URLs are not fetched blindly.

## Environment and data

- [ ] Auditing is on at environment, table and column level for important data; retention is set.
- [ ] Activity logging is on and reaches Purview / Sentinel; alerts exist for role changes, audit changes and bulk exports.
- [ ] DLP policies cover the environment; tenant isolation is on.
- [ ] IP firewall / cookie binding / session timeouts are configured where required.
- [ ] Non-production environments contain no real personal data, or masked data only.
- [ ] Personal data is mapped, retained only as long as needed, and data subject requests can be served.

## Process

- [ ] A threat model exists for the solution and is updated with new trust boundaries.
- [ ] Secret scanning with push protection is on in the repository.
- [ ] Dependencies are scanned; there is an owner for patching.
- [ ] There is a runbook for a leaked secret, a compromised account and a portal data exposure, and someone has practised it.
