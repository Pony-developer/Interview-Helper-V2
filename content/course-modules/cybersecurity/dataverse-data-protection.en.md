Roles, column security and data policies are the base. In the last two years the platform has added a second layer that works even when a role is too wide or a session has been stolen. This lecture is about those controls and about what each of them does **not** do.

Most of them need a **Managed Environment**. Names and availability change quickly, so check the documentation before you promise a control to a customer.

## Masking rules: show only what the job needs

Column security has two answers: the user sees the value or doesn't. A support agent who has to confirm "the card ending in 4417" needs a third one.

A **masking rule** is a regular expression plus a masking character. You attach it to a column that is already protected by column security, and `4111 1111 1111 4417` becomes `**** **** **** 4417`. The column security profile then has a separate permission for the full value:

| Read unmasked | Meaning |
| --- | --- |
| Not allowed | only the masked value |
| One record | the full value of a single record, on request |
| All records | full values in lists too |

Everybody gets the masked value by default, **including system administrators**. The full value has to be asked for explicitly, so a report or an export doesn't leak it by accident. Administrators are allowed to ask, so masking isn't a protection against them.

Keep in mind: a plug-in running as SYSTEM works with real values. If it copies a national id into a description, the copy isn't masked.

## App access control: which apps may connect

A user's role says what they may read, not **which program** reads it. A salesperson with a legitimate login can connect a script or a desktop tool and download every contact they can see.

**App access control** (preview) keeps a list of allowed or blocked client applications per environment. A token from any other client id is refused. Turn it on in audit mode first and look at the results, because Excel, Power BI, XrmToolBox and your own tools are clients too.

It checks **user** tokens. An integration that signs in as an application isn't covered: to stop that one, deactivate its application user.

## The session: who, from where, until when

- **IP firewall** and **IP-based cookie binding** (previous lecture) limit where a stolen session works.
- **Continuous access evaluation** ends a user's session soon after the account is disabled or its sessions are revoked, without waiting for the token to expire.
- **Audit** still matters: all of this reduces risk, none of it tells you afterwards what was read.

## Outbound traffic: virtual networks

Plug-ins and connectors normally call out from shared Microsoft addresses, so the ERP or database has to be open to the internet or to a long list of IP ranges. With **virtual network support** the environment gets a delegated subnet in your Azure network. Plug-in and supported connector calls leave through it and reach **private endpoints**: Key Vault, SQL and internal APIs need no public address at all.

It has a second benefit: your network team can now see and filter outbound traffic, so a plug-in that suddenly calls an unknown host is noticed or blocked.

## No passwords in plug-ins: managed identity

A plug-in used to need a client secret to call an Azure resource. With **managed identity for plug-ins** the platform gets the token:

```csharp
var identity = (IManagedIdentityService)serviceProvider.GetService(typeof(IManagedIdentityService));
string token = identity.AcquireToken(new[] { "https://vault.azure.net/.default" });
```

Entra ID trusts it through a federated credential tied to the **environment** and to the **certificate that signed the assembly**. A copy of the plug-in in another environment, or one signed by somebody else, gets no token. Use a certificate from a real authority; self-signed ones are for development only. Guard the signing key well: whoever has it can be your plug-in.

## Production without hand-made changes

The **Block unmanaged customizations** setting (off by default) refuses direct changes in the environment: every form, role and plug-in step has to arrive in a managed solution, through the pipeline. An attacker with a maker's account can no longer quietly add a web resource. The next module but one shows the pipeline side.

## The Security page

The Power Platform admin center has a **Security** area with a score and recommendations: too many administrators, environments without a security group, auditing switched off. Use it as a to-do list. A high score means the recommended switches are on. It doesn't mean your table permissions or plug-ins are correct.

## Which control answers which threat

| Threat | Control | What remains |
| --- | --- | --- |
| Support staff see full card numbers | masking rule | copies in other columns |
| A user downloads everything with a script | app access control, export privilege | screenshots, allowed apps |
| Stolen browser session | cookie binding, IP firewall, CAE | an attacker on the same network |
| Leaked client secret | managed identity | rights of the identity itself |
| ERP reachable from the internet | virtual network, private endpoint | a bad call from inside |
| Change made directly in production | block unmanaged customizations | the pipeline |

The last column is the useful part in an interview: a control you can't describe the limits of is a control you haven't understood.
