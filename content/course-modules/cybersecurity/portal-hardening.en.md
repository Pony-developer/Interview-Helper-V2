Permissions decide what a visitor may see. Hardening reduces how much an attacker can try, and how far a mistake can spread.

## Visibility and access

- **Anonymous access to Dataverse.** If a site has no public data, an administrator can switch anonymous reading off in the Power Platform admin center (**Manage → Power Pages → Settings → Anonymous access to Dataverse**), for chosen sites or the whole tenant. It overrides whatever table permissions the makers set. Anonymous visitors can still *create* records, so contact forms keep working.
- **Site visibility.** A site can be **private** (only chosen people in your tenant can open it) or **public**. Keep sites private while they're being built; publish deliberately.
- **Registration.** Turn off open registration where the audience is known; use **invitations** or sign-in only through Entra ID / External ID with pre-created contacts. If registration must stay open, require e-mail confirmation and CAPTCHA.
- **Identity providers.** Disable those you don't use (especially local authentication). Require MFA in the identity provider.
- **Admin access.** Make the people who edit the site in Power Pages design studio a short list; site content (Liquid, JavaScript, content snippets) is code that runs for every visitor.

## Liquid and custom code

Liquid runs on the server with the site's permissions filter applied, but it doesn't make your output safe by itself:

```liquid
<h2>Results for {{ request.params.q | escape }}</h2>
{% fetchxml cases %}
<fetch>
  <entity name="incident">
    <attribute name="title" />
    <filter>
      <condition attribute="title" operator="like" value="%{{ request.params.q | escape }}%" />
    </filter>
  </entity>
</fetch>
{% endfetchxml %}
```

- Apply `escape` to every value that comes from the request or from data other users wrote.
- `fetchxml` respects table permissions; still don't let request parameters choose table or column names.
- Don't print internal ids, other contacts' data or debugging output into pages "just for now".
- Custom JavaScript on pages follows the web resource rules from the previous module: no secrets, `textContent` over `innerHTML`, no `eval`.

## HTTP headers and CORS

Set security headers through site settings: `HTTP/Content-Security-Policy` (sites created before November 2025 may have none; start with `-Report-Only`), `HTTP/X-Frame-Options`, `HTTP/X-Content-Type-Options`. Configure **CORS** (`HTTP/Access-Control-Allow-Origin`…) only if another site really calls your portal from a browser, and only for that exact origin.

## Traffic protection

- **Web Application Firewall.** Power Pages can turn on a WAF at the edge (Azure Front Door) with managed rule sets for common attacks (OWASP core rules, bot protection) and custom rules such as rate limits and geo filters. It is available for production sites. A WAF doesn't fix a wrong table permission: a request for data that the site allows looks perfectly normal.
- **IP restrictions** for sites that serve only known networks (partners, an internal audience).
- **CAPTCHA** on anonymous forms, and rate limits on anything that creates records or sends e-mails, so a bot can't flood Dataverse or use you as a spam relay.

## Forms and files

- Anonymous forms create records with the site's permissions: give Anonymous Users **Create** only on the one table the form needs, never Read on it.
- Hidden form fields and default values can be changed by the visitor; set sensitive values (owner, status, priority, related account) in a plug-in or flow on the server.
- Restrict file uploads by type and size in the form's settings; scan files before staff open them.

## Errors and diagnostics

Keep **custom errors** on and **detailed errors** off in production: stack traces reveal table names, FetchXML and internal URLs. Diagnostic logging goes to your Azure storage, not to the visitor.

## Check it

- Run the **security scan** in the Power Pages Security workspace: it scans the site (a deep scan follows OWASP-style checks) and lists findings with fixes. By default it covers **only anonymous pages**: tick *Include authenticated pages* and give it a test account.
- Review the site's **Security** workspace pages: table permissions with Global scope, roles with many permissions, anonymous access.
- Test as anonymous and as each persona, including direct `/_api/` calls and changed ids in URLs.
