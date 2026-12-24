## The incident response cycle

Most organisations follow the NIST model (SP 800-61, aligned with the NIST Cybersecurity Framework 2.0 since 2025). Its phases, in plain words:

1. **Prepare**: owners and contacts, runbooks, logging and alerts in place, access for responders, backups you have tested.
2. **Detect and analyse**: an alert or a report arrives; decide whether it's an incident, how bad, what is affected.
3. **Contain**: stop the damage from growing, while keeping evidence.
4. **Eradicate and recover**: remove the cause, restore normal service, watch for a return.
5. **Learn**: a blameless review, and fixes so it doesn't happen again.

## A runbook: a leaked client secret

**Detect.** Secret scanning flags a commit, or Sentinel reports sign-ins of a service principal from an unknown IP.

**Contain** (minutes, not days):

- disable the **application user** in the environment, or remove the secret from the app registration; if the integration is business-critical, create a new secret first and deploy it, then delete the old one;
- if a person's account is involved: disable it in Entra ID and **revoke sessions** (refresh tokens) so existing sign-ins stop too;
- don't delete anything: logs and the attacker's records are evidence.

**Analyse.**

- Entra sign-in logs for the service principal: when, from where, which resource;
- Dataverse audit: what the application user created, changed, deleted; Purview activity log: what it read and exported;
- what the role allowed: the blast radius is the role's privileges, which is why least privilege matters.

**Eradicate and recover.** Rotate every secret that might have travelled with it, fix the repository (and its history), restore changed data from audit history or backups, re-enable the integration with a better credential (certificate or managed identity).

**Learn.** Why was the secret in the repository? Add push protection, pre-commit scanning, and move the integration to managed identity. Personal data affected? The data protection officer decides on notifying the regulator (under GDPR within 72 hours of becoming aware) and the people concerned.

## Other common Dynamics incidents

- **A portal exposes other customers' data**: switch the site to private or remove the faulty table permission at once, and check from a private browser window that `/_api/` now refuses; then find out which records were viewed (site logs and WAF logs, especially `/_api/` and `/_odata/` requests) and who registered recently.
- **Mass deletion or a runaway flow**: turn off the flow or plug-in step, disable the account, restore from audit history or an environment backup (to a copy first).
- **Phished administrator**: revoke sessions, reset credentials and MFA methods, review all admin actions since the sign-in: new users, roles, app registrations, registered devices, consent granted to apps, DLP and environment changes. A password reset alone doesn't remove a device or an app that the attacker added.
- **An AI agent did something it shouldn't have**: unpublish it or turn off its connection, keep the conversation and tool logs, find the text that steered it (an e-mail, a case, a web page), and undo its changes from the audit history.

## Vulnerability management

- **Know what you run**: solutions and their publishers, web resource libraries and versions, NuGet and npm dependencies of plug-ins and PCF controls, Azure resources of integrations.
- **Scan continuously**: solution checker in the pipeline, Dependabot or `npm audit` / `dotnet list package --vulnerable`, secret scanning, Microsoft Defender for Cloud on Azure resources, the Power Pages security scan.
- **Patch by risk**, not by CVSS score alone. Ask three questions: is it already being exploited (the CISA **KEV** catalogue), how likely is that soon (the **EPSS** score), and can an attacker reach it in your solution? A flaw in an internet-facing portal comes before the same flaw in an internal tool.
- **Penetration testing**: you may test your own tenant and resources under Microsoft's Cloud Penetration Testing Rules of Engagement, without denial-of-service tests and without touching other customers. Hire testers for portals and custom APIs before launch.
- **Responsible disclosure**: give researchers a way to report issues (a `security.txt`, a mailbox), and report platform vulnerabilities to the Microsoft Security Response Center.
