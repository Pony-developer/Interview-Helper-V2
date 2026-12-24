MFA stops an attacker who only knows the password. So attackers stopped guessing passwords: they now steal the **result** of a successful sign-in, a token or an authorization code. For Dynamics 365 this matters twice, because one Entra ID session opens e-mail, SharePoint, the Power Platform admin center and Dataverse.

## Device code phishing

The device code flow exists for tools without a browser: the tool shows a short code, and the user enters it at `microsoft.com/devicelogin`. The attack uses the same steps:

1. The attacker starts a device code sign-in on their own computer and gets a code.
2. The victim receives "Join the Teams meeting, your code is…".
3. The victim opens the **real** Microsoft page, enters the code and passes MFA.
4. The attacker's computer receives the access and refresh tokens.

There is no fake page to notice and no password to steal. Microsoft described the first large campaign (Storm-2372) in February 2025. Since then the technique has been sold as ready-made kits, and a campaign in December 2026 went one step further: it used the stolen sessions to register more than 400 devices of its own in about 300 tenants.

**Defence:** a Conditional Access policy with the **Authentication flows** condition that blocks device code flow. Start in report-only mode, find who really uses it (old scripts, meeting-room devices), make narrow exceptions, then block it for everyone else.

## Stolen authorization codes (ConsentFix)

Many Microsoft tools finish a sign-in by redirecting the browser to `http://localhost/?code=…`. In a ConsentFix attack a web page asks the victim to "prove you're human": sign in through a normal Microsoft link, then copy the address of the page that didn't load and paste it into a box. That address contains the authorization code, and the attacker exchanges it for tokens.

Blocking device code flow **doesn't** stop this one. What helps: teach people never to paste an address or a command that a page asks for, limit who may use developer tools such as Azure CLI (require assignment for the enterprise application), and look for sign-ins to those tools by people who aren't developers.

## Consent phishing

Here the user is asked to approve an app: "ReportHelper wants to read your mail and access Dynamics 365 as you". After the approval the app has its own refresh token. Changing the password doesn't remove it.

**Defence:** by default users may approve apps for any permission that doesn't need an administrator. Change that to *verified publishers and low-impact permissions* or switch it off, and turn on the **admin consent workflow** so people have a legal way to ask.

## Fake sign-in pages in the middle

An adversary-in-the-middle kit shows a copy of the sign-in page and passes everything on to the real one, MFA code included, then keeps the session cookie. **Phishing-resistant** methods (passkeys, FIDO2 keys, Windows Hello, certificates) stop it because they're tied to the real domain. Codes from SMS or an app don't.

## Which control stops what

| Control | Fake sign-in page | Device code | Stolen code | App consent |
| --- | --- | --- | --- | --- |
| Any MFA | no | no | no | no |
| Phishing-resistant MFA | **yes** | no | no | no |
| Block device code flow | no | **yes** | no | no |
| Compliant device required | **yes** | **mostly** | **mostly** | no |
| Restricted user consent | no | no | no | **yes** |

No row covers everything, which is why the policies are used together. **Token Protection** (a token that works only on the device it was issued to) currently covers Exchange Online and SharePoint Online, among others. Dataverse isn't on the documented list, so don't count on it for Dynamics 365.

## Mandatory MFA and your scripts

Microsoft now requires MFA for administration: the Azure and Entra portals since October 2024, and since October 2025 also Azure CLI, Azure PowerShell and the management API for create, update and delete operations. A "service user" with a password in a script therefore fails sooner or later. Move the script to a **workload identity**: a managed identity, a federated credential or a certificate.

## When it has already happened

1. Revoke the user's sessions; reset the password and review the MFA methods.
2. Remove **devices** registered since the first suspicious sign-in.
3. Remove **app consents** and new app registrations or credentials.
4. Check what the account did in Dataverse: exports, new application users, role changes, new flows and connections.

**Continuous access evaluation** shortens the damage: Dataverse supports it for user sign-ins since the autumn of 2026. When an account is disabled or its sessions are revoked, access ends in near real time and not when the token expires an hour later.

## What a developer does about it

- Don't build tools that need the device code flow; use authorization code with PKCE.
- Ask for the smallest delegated permissions, so your own app doesn't look like a phishing one.
- Verify your app's publisher.
- Never ask colleagues to paste tokens, codes or redirect addresses into a chat "to debug".
