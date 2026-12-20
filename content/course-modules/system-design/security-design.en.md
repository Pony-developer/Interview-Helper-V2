Security can't be bolted on after the boxes are drawn. In an interview you don't need a full threat model, but you should show where identity, authorisation, encryption and abuse protection live in your design.

## Identity and authentication

- **Users** sign in through an identity provider (your own or Entra ID, Auth0, Cognito, Keycloak) with OpenID Connect; enforce MFA where it matters; support SSO for business customers.
- Sessions: short-lived **access tokens** (JWT, minutes) plus **refresh tokens** (rotated, revocable). For browsers, prefer HTTP-only, Secure, SameSite cookies over storing tokens in JavaScript-accessible storage.
- **Services** authenticate to each other with workload identities: mTLS certificates (service mesh), OAuth client credentials, or cloud **managed identities**; never shared static passwords.

## Authorisation

- **Authenticate at the edge, authorise everywhere.** The gateway validates tokens; each service still checks that the caller may perform this action on **this object**. Broken object-level authorisation (changing `/orders/123` to `/orders/124`) is the top API vulnerability.
- Models: **RBAC** (roles), **ABAC** (attributes: department, region, data classification), **ReBAC** (relationships: "can view if member of the folder's team", as in Google Zanzibar-style systems such as OpenFGA, SpiceDB).
- Centralise policy decisions where many services share rules (OPA, a permissions service), but keep checks close to the data.
- Least privilege for services too: the reporting service gets read-only database access.

## Protecting data

- **In transit**: TLS everywhere, including inside the network for sensitive systems (zero trust).
- **At rest**: disk/database encryption (usually on by default in the cloud); **application-level** encryption for especially sensitive fields (national IDs, health data) with keys in a KMS; envelope encryption with per-tenant keys where useful.
- **Secrets**: in a secrets manager (Key Vault, AWS Secrets Manager, HashiCorp Vault), rotated automatically, never in code, images or logs. Better still: managed identities that need no secrets.
- **Minimise** what you store: don't keep card numbers (use a PCI-compliant payment provider's tokens); retain data only as long as needed; pseudonymise analytics data.
- **Privacy regulations** (GDPR and others): data residency, the right to deletion (know everywhere personal data is copied: caches, search indexes, backups, warehouses, logs), consent, audit.

## Network design

- Private networks (VPCs/VNets) with public entry only through the load balancer/gateway/CDN.
- Databases and internal services have no public addresses; private endpoints for managed services.
- Segment by sensitivity; restrict egress (which external hosts services may call) to limit data exfiltration and SSRF damage.
- **Zero trust**: don't trust the network location; authenticate and authorise every request.

## Abuse and attack protection

| Threat | Controls |
| --- | --- |
| DDoS | CDN/anycast absorption, cloud DDoS protection, rate limiting, autoscaling with caps |
| Credential stuffing, brute force | rate limits per account and IP, MFA, bot detection, breached-password checks |
| Injection (SQL, command), XSS | parameterised queries, output encoding, CSP, input validation, WAF as an extra layer |
| SSRF | allow-lists for outbound URLs, block metadata endpoints, separate egress proxies |
| Scraping, fake accounts, spam | quotas, CAPTCHA/attestation on risky actions, behaviour analysis |
| File upload abuse | size/type limits, malware scanning, store in object storage on a separate domain, never execute |
| Supply chain | dependency scanning, signed images, pinned versions, SBOMs |

## Auditability

- **Audit logs** of security-relevant actions (logins, permission changes, data exports, admin actions): append-only, tamper-evident, retained per policy, with who/what/when/where.
- Detect anomalies: unusual login locations, mass downloads.

## Secure by design checklist for an interview

1. Where do users authenticate, and how do tokens flow?
2. Where is authorisation enforced, at object level?
3. Which data is sensitive; how is it encrypted, minimised and deleted?
4. Which components are public; is everything else private?
5. How are secrets and service identities managed?
6. What abuse is likely for this product (spam, scraping, fraud), and what limits it?
7. What is logged for audit, and what must never be logged?
