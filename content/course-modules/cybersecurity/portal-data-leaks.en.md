In the summer of 2026 a group that called itself ExfilSquad published data of 13 organisations and claimed about 27 million records. The published analyses found no vulnerability in the platform. The sites themselves were giving the data away: the **Anonymous Users** role could read sensitive tables, and the portal Web API was on. The attackers only had to ask.

It wasn't new. Researchers had described the same mistake in Power Pages sites in 2024, and more than ten thousand sites are public. So this lecture is about one question: **what does your site answer to a person who isn't signed in?**

## How the leak is put together

Each step looks harmless on its own:

1. A list on a page stays empty for visitors. Somebody "fixes" it with a **Global** Read permission for Anonymous Users.
2. A script needs one column, so the Web API is switched on for the table: `Webapi/contact/enabled = true`.
3. The list of columns is wide, "so we don't have to come back to it".
4. The page is later removed. The permission and the setting stay.

From that moment this request works for anyone, without a page and without a login:

```http
GET /_api/contacts?$select=firstname,emailaddress1&$top=5000
```

Hiding the page or the column on a form changes nothing: the request doesn't go through the page.

## Two doors, one lock

| Door | Opens when |
| --- | --- |
| Lists, forms and Liquid on pages | a table permission allows it |
| `/_api/<table>` | a table permission allows it **and** the Web API is on for the table with listed columns |
| `/_odata/<name>` | a list has its OData feed switched on |

The table permission is the lock on all of them. The Web API settings only decide whether the data can be taken conveniently, in bulk, with paging. Fix the permission first, then the settings.

A second trap is **Authenticated Users**. If anybody can register, "signed in" means "has an e-mail address". A Global permission for this role on a site with open registration is almost the same as an anonymous one.

## Check your site in fifteen minutes

Only test sites you're responsible for.

1. **List the settings.** Find every site setting that matches `Webapi/*/enabled` with the value `true`, and the `fields` next to it. A newer setting, `UseFieldsFromView`, takes the columns from a Dataverse view instead: check that view as well.
2. **List the permissions** with Global scope. For each: which role, which table, who asked for it?
3. **Ask as a stranger.** In a private window open `/_api/contacts?$select=fullname&$top=1`, then the same for incidents, accounts, notes and your own tables. The right answer is an error.
4. **Ask as a customer.** Repeat it with a test account that has only the default role, and with ids of other customers.
5. **Look for old feeds**: lists with OData enabled, pages nobody links to, a forgotten test site with a copy of production data.

Put step 3 into the pipeline as an automatic test: a few requests after each deployment, which must all fail. A wrong permission is then found the same day.

## Switches above the makers

- **Anonymous access to Dataverse** (Power Platform admin center): an administrator turns anonymous reading off for a site or for the whole tenant, whatever the makers have configured. Creating records still works, so contact forms survive. For a site without public data this is the best five minutes you can spend.
- **Enhanced authorization** (opt-in since July 2026): contacts are mapped to Dataverse users and web roles to security roles, so Dataverse itself checks each request. It adds a **Custom** scope with your own FetchXML filter. A Global permission is still Global: the new model isn't a repair for a wrong rule.
- The **security scan** and the Security workspace show anonymous permissions. Read them after each release, not only before go-live.

## Would you notice?

Reading isn't recorded by Dataverse auditing, and one request for 5,000 rows looks normal to a firewall. Collect the site's logs and WAF logs and look for:

- `/_api/` and `/_odata/` requests **without** a signed-in user;
- one address that pages through a table (`$skiptoken`, thousands of rows, several tables in a row);
- requests for tables no page uses: `systemuser`, `annotation`, `email`.

## If it has already leaked

Close it first: turn off anonymous access or make the site private. Then save the logs before they expire, and find out which tables and columns were open, since when, and which requests succeeded. Personal data means the clock for notifying the regulator is already running (see the lecture on regulations). Don't change the permission quietly and hope: publishing the data is exactly what these groups do.

The next practice builds the check from step 1 and 2 as a small tool.
