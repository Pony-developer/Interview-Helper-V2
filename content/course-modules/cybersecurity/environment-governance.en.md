Roles protect data inside an environment. A whole layer of security sits **around** environments: who can create them, who can get in, what data can leave, and from where. Developers rarely own these settings, but they design solutions that depend on them and are asked about them in interviews.

## Environments

- Separate **development, test and production** environments; production contains real personal data, the others shouldn't (use masked or synthetic data).
- Restrict who can **create** environments (tenant settings in the Power Platform admin center); otherwise every maker's trial becomes an unmanaged copy of company data.
- Assign a **security group** to each environment, so only its members can be users there, even if they have a licence.
- Use **Managed Environments** for production: they unlock IP firewall, customer-managed keys, sharing limits, solution checker enforcement and usage insights.
- Protect against loss: backups and retention, and the ability to restore deleted environments within the recovery period.

## Data policies (DLP)

Microsoft now calls them simply **data policies**; people and older documents still say DLP.

Power Automate and Power Apps can move data anywhere a connector reaches. **DLP policies** classify connectors into **Business**, **Non-business** and **Blocked**: a flow or app can't combine connectors from the Business and Non-business groups, and Blocked connectors can't be used at all. Typical baseline:

- Business: Dataverse, SharePoint, Office 365 Outlook, your custom connectors;
- Non-business: social media, consumer storage;
- Blocked: connectors nobody should use with company data.

Policies can be tenant-wide or per environment, and **connector action control** and **endpoint filtering** narrow individual connectors (for example, allow HTTP only to your own domains). **Tenant isolation** blocks connections to other Entra tenants, so a maker can't sign the Dataverse connector into a personal tenant.

**Advanced connector policies** are the next generation. Instead of three groups there is an allow-list: every connector and action is blocked until you allow it, and a connector that Microsoft adds tomorrow is blocked too. They also cover MCP servers. They don't cover custom and HTTP connectors yet, so keep a classic data policy for those; in the default mixed mode the stricter of the two wins.

## Network and session controls

- **IP firewall for Dataverse**: allow access only from listed IP ranges (office, VPN, Azure services); start in audit-only mode. Two settings surprise people: audit-only is on by default, so nothing is blocked until you turn it off, and **application users are allowed from any address** by default. A stolen client secret therefore works from anywhere until you clear that option.
- **IP-based cookie binding**: a session cookie stolen and replayed from another IP address stops working.
- **Session and inactivity timeouts** (Privacy + Security settings): shorter for sensitive environments.
- **Conditional Access** in Entra ID, targeting the Dynamics 365 / Power Apps cloud apps: compliant devices, MFA, blocked countries, sign-in risk.

## Encryption and Microsoft access

- Data is encrypted at rest with Microsoft-managed keys by default; **customer-managed keys** (CMK) let you hold the key in your own Key Vault and revoke it.
- **Customer Lockbox**: when a Microsoft engineer needs access to your data for a support case, your approver must approve it.

## Privacy and compliance

- **Know your personal data**: which tables and columns hold it, why, and for how long. Use retention policies or long-term data retention, and delete what you no longer need.
- Support **data subject requests** (GDPR): find, export, correct and delete a person's data across tables, notes, attachments, audit history and integrations.
- **Data residency**: environments live in a chosen geography; integrations that copy data elsewhere (Azure, ERP, analytics) must respect the same rules.
- Use **sensitivity labels** and Microsoft Purview where the organisation has them, and mask data in non-production copies.

## The developer's part

- Design solutions that work under DLP: if a flow needs HTTP to an external API, plan a custom connector in the Business group with endpoint filtering, not "ask the admin to relax DLP".
- Don't require System Administrator for setup steps that a custom role could do.
- Document which settings your solution depends on (CSP sources, IP ranges of your Azure Functions, connectors), so admins can secure the environment without breaking you.
