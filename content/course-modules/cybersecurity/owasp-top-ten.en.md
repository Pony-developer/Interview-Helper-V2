The **OWASP Top 10** is a list of the most critical risks of web applications, built from data on real vulnerabilities and a survey of practitioners. Interviewers love it, auditors use it as a checklist, and it maps well onto Dynamics 365 work. The 2025 edition is current; the 2021 one is still quoted everywhere, so know both.

## The 2025 list, with Dynamics examples

| # | Category | What it looks like in a Dynamics project |
| --- | --- | --- |
| A01 | **Broken Access Control** | a portal table permission with Global scope; a custom API with no `ExecutePrivilegeName`; a plug-in that runs as SYSTEM and does what the caller can't; IDOR: a page that loads any record by the id in the URL |
| A02 | **Security Misconfiguration** | auditing off, CSP off, verbose errors on a portal, open registration on a site that should be invite-only, default site settings |
| A03 | **Software Supply Chain Failures** | an outdated jQuery in a web resource; a compromised npm package inside a PCF control; a managed solution from an unknown vendor |
| A04 | **Cryptographic Failures** | client secrets in plain text in a config table; TLS checks disabled in an integration; home-made "encryption" with Base64 |
| A05 | **Injection** | FetchXML or OData built by concatenation; XSS through `innerHTML` in a web resource; Liquid output without `escape` |
| A06 | **Insecure Design** | a discount that the browser calculates and the server trusts; a password reset that relies on a guessable link |
| A07 | **Authentication Failures** | local portal accounts with weak passwords and no lockout; shared admin accounts; legacy username/password connection strings |
| A08 | **Software or Data Integrity Failures** | unsigned packages deployed by hand; a webhook endpoint that accepts unsigned calls; deserialising untrusted data |
| A09 | **Security Logging and Alerting Failures** | no auditing on sensitive tables; nobody looks at the alerts; logs that contain passwords |
| A10 | **Mishandling of Exceptional Conditions** | a plug-in that swallows an exception and continues with partial data; a check that "fails open" when a service times out |

## What changed since 2021

- **Server-Side Request Forgery** (A10 in 2021) was folded into Broken Access Control.
- **Vulnerable and Outdated Components** grew into **Software Supply Chain Failures**: not only old libraries, but also build pipelines, package registries and dependencies of dependencies.
- **Security Misconfiguration** rose to second place: modern platforms are mostly configured rather than coded, and Dynamics is a good example.
- **Mishandling of Exceptional Conditions** is new: errors that leave the system in an unsafe state.

## Broken access control in detail

It's number one for a reason. Typical forms:

- **IDOR** (insecure direct object reference): `GET /cases?id=42` returns case 42 to anyone. In Dataverse, the platform checks the record for every call, so IDOR mostly appears in your own code: an Azure Function or a plug-in that reads with elevated rights and returns the result.
- **Missing function-level checks**: a button is hidden in the ribbon, but the action behind it is callable directly.
- **Privilege escalation through impersonation**: code that uses `CallerId` or a SYSTEM service without checking what the original user may do.
- **CORS and token mistakes** that let another origin act for the user.

The rule that fixes most of it: **every request is authorised on the server, for this user, this record and this action.**

## Using the list

The Top 10 is an awareness document, not a complete standard. For requirements you can test against, use the **OWASP ASVS** (Application Security Verification Standard, version 5 since 2025); for a quick review, the **OWASP Cheat Sheet Series** has one page per topic (XSS prevention, CSRF, authentication, secrets…). AI has its own lists: the **OWASP Top 10 for LLM Applications** and the **Top 10 for Agentic Applications**; the module on AI agents uses the second one.
