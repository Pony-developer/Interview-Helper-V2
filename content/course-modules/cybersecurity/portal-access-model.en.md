A **Power Pages** site (formerly Power Apps portals) puts Dataverse data in front of people outside the company: customers, partners, citizens, sometimes anonymous visitors. It's the most exposed part of a Dynamics solution, and most portal incidents are configuration mistakes, not platform bugs.

## Who is the visitor?

- **Anonymous visitors** get the built-in **Anonymous Users** web role.
- **Signed-in users** are **contacts** in Dataverse. They sign in through an identity provider:
  - **Microsoft Entra ID** for employees or partners in your (or a trusted) tenant;
  - **Microsoft Entra External ID** for customers (the successor of Azure AD B2C, which is no longer sold to new customers);
  - other OpenID Connect, SAML 2.0 or WS-Federation providers, and social providers;
  - **local authentication** (user name and password stored by the site): legacy, not recommended. Prefer an external provider that brings MFA, lockout and password policies.
- Every signed-in contact gets the built-in **Authenticated Users** role, plus any web roles you assign.

In the classic model the site itself talks to Dataverse with its own identity, and Power Pages filters the data. **Web roles and table permissions are the only thing that stands between the internet and your data.**

Since July 2026 a site can opt in to **enhanced authorization**: every contact is mapped to an internal Dataverse user, every web role to a security role, and every table permission to a privilege with a record filter. Dataverse itself then enforces the access. You still configure web roles and table permissions as before, and a wrong Global permission is still wrong: the new model changes who checks the rule, not the rule.

## Table permissions

A table permission grants **privileges** (Read, Write, Create, Delete, Append, Append To) on one **table**, to one or more **web roles**, within a **scope**:

| Scope | Records it covers |
| --- | --- |
| **Global** | every record of the table |
| **Contact** | records related to the signed-in contact through a relationship (e.g. cases where the customer is me) |
| **Account** | records related to the contact's parent account (e.g. every case of my company) |
| **Self** | the contact record of the signed-in user (my profile) |
| **Parent** | records related to records allowed by another (parent) permission: the notes of cases I can see |
| **Custom** | records that match a FetchXML filter (only free events for anonymous visitors); needs enhanced authorization |

Permissions are additive: a user gets the union of everything their web roles allow. That's why one forgotten Global permission on Authenticated Users exposes the whole table to anyone who registers.

Table permissions apply to everything the site does with data: lists, forms, the Liquid `fetchxml` tag and `entityview`, and the portal Web API. On current sites **lists and forms always enforce them**: the old "enable table permissions" switch no longer turns them off.

## Column permissions

Column permissions restrict individual columns (for example, hide `creditlimit` from customers who can read their account), similar to column security in Dataverse. Use them instead of hiding fields on forms.

## Page permissions

Page permissions restrict a web page (and optionally its child pages) to web roles. They control **navigation**, not data: a restricted page whose data is also readable through a list elsewhere, or the Web API, isn't protected by the page permission. Always secure the tables first.

## The portal Web API

Client-side scripts on a site can read and write Dataverse through `/_api/…`. It's off by default and opened per table with site settings:

```text
Webapi/contact/enabled = true
Webapi/contact/fields  = firstname,lastname,telephone1     (* no longer works)
```

Every call is also checked against table and column permissions, and requires the anti-forgery token (`__RequestVerificationToken` header). List columns explicitly. The wildcard `*` used to expose every column, including ones your forms never show (`parentcustomerid`, `ownerid`, status fields). Microsoft removed it for all sites on **14 September 2026**: requests to a table configured with `*` now fail. When you repair such a site, don't paste in the full list of columns, or you recreate the problem; list what the pages need.

## Designing it

1. List the personas (anonymous, customer, customer admin, partner) and what each must read and change.
2. Create web roles for them; keep **Authenticated Users** minimal.
3. Grant the narrowest scope that works: Self → Contact → Account → Global (Global only for genuinely public data, Read only).
4. Use Parent permissions for child data instead of new Global ones.
5. Test as each persona with a real test contact, including direct `/_api/` calls, not just the pages.
