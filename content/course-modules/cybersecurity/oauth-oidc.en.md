Everything in Dynamics 365 online signs in through **Microsoft Entra ID** (formerly Azure AD), with two open standards: **OAuth 2.0** for authorisation ("this app may call that API") and **OpenID Connect** on top of it for authentication ("this user signed in").

## The roles

- **Resource owner**: the user whose data it is.
- **Client**: the app that wants access (a SPA, an Azure Function, a console tool, XrmToolBox).
- **Authorisation server**: Entra ID, which issues tokens.
- **Resource server**: the API that accepts tokens (Dataverse, Microsoft Graph, your own Azure Function).

## Tokens

| Token | For | Format | Lifetime |
| --- | --- | --- | --- |
| **Access token** | calling an API: `Authorization: Bearer …` | JWT in Entra ID (treat it as opaque in the client) | about an hour |
| **ID token** | telling the client who signed in | JWT, always | short; never send it to an API |
| **Refresh token** | getting new access tokens without a new sign-in | opaque | long; keep it as safe as a password |

Key claims of an access token: `iss` (who issued it), `aud` (which API it is for), `exp` / `nbf` (valid when), `tid` (tenant), `oid` / `sub` (who), `scp` (delegated permissions, space-separated) or `roles` (application permissions or app roles), `azp` / `appid` (which client app).

## The flows you need

- **Authorization code + PKCE**: interactive sign-in for web apps, SPAs, desktop and mobile apps. The browser goes to Entra ID, comes back with a one-time code, and the app exchanges it for tokens. PKCE (a secret `code_verifier` and its hash, the `code_challenge`) makes a stolen code useless.
- **Client credentials**: an app with no user (a daemon, an integration) authenticates as itself with a secret, a certificate or a managed identity. Its tokens carry `roles`.
- **On-behalf-of**: an API receives a user's token and exchanges it for a token to call another API as the same user (your Function calling Dataverse for the signed-in user).
- **Device code**: sign-in on a device without a browser (a CLI tool): the user enters a code on another device. It is also a favourite of phishers (see the lecture on identity attacks), so Microsoft recommends blocking it with Conditional Access wherever it isn't needed.

Avoid **implicit flow** (tokens in the URL fragment) and **resource owner password credentials** (the app collects the password; no MFA). Both are legacy.

## Validating a token in your API

Use a library (Microsoft.Identity.Web, MSAL, the Functions/App Service authentication), but know what it checks:

1. the **signature**, with the keys published at the tenant's OpenID metadata (`/.well-known/openid-configuration` → `jwks_uri`); reject `alg: none`;
2. the **issuer**: your tenant (`https://login.microsoftonline.com/{tid}/v2.0` or the v1 form `https://sts.windows.net/{tid}/`); for multi-tenant apps, an allow-list of tenants;
3. the **audience**: exactly your API's App ID URI or client id; a token for Dataverse or Graph must be rejected;
4. **lifetime**: `exp` and `nbf`, with a small clock skew (a few minutes);
5. **permissions**: the required scope in `scp` for user calls, or the required role in `roles` for app calls.

A token that passes 1–4 proves who the caller is. Step 5 and your own business checks decide what they may do.

## Scopes and consent

Delegated permissions (`scp`) are the intersection of what the **app** was granted and what the **user** may do: a delegated call to Dataverse with `user_impersonation` still runs under the user's security roles. Application permissions (`roles`) are granted by an admin and act without a user. For Dataverse, the application's rights come from the **application user** and its security roles (next lecture), not from Entra permissions alone.
