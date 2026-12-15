A **Power Pages** site (formerly Power Apps portals) puts Dataverse data in front of people outside the company: customers, partners, citizens, sometimes anonymous visitors. It's the most exposed part of a Dynamics solution, and most portal incidents are configuration mistakes, not platform bugs.

## Who is the visitor?

- **Anonymous visitors** get the built-in **Anonymous Users** web role.
- **Signed-in users** are **contacts** in Dataverse. They sign in through an identity provider:
  - **Microsoft Entra ID** for employees or partners in your (or a trusted) tenant;
  - **Microsoft Entra External ID** for customers (the successor of Azure AD B2C, which is no longer sold to new customers);
  - other OpenID Connect, SAML 2.0 or WS-Federation providers, and social providers;
  - **local authentication** (user name and password stored by the site): legacy, not recommended. Prefer an external provider that brings MFA, lockout and password policies.
- Every signed-in contact gets the built-in **Authenticated Users** role, plus any web roles you assign.

The site itself talks to Dataverse with its own identity. It doesn't use the visitor's Dataverse security roles at all: **web roles and table permissions are the only thing that stands between the internet and your data.**

## Table permissions

A table permission grants **privileges** (Read, Write, Create, Delete, Append, Append To) on one **table**, to one or more **web roles**, within a **scope**:

| Scope | Records it covers |
| --- | --- |
| **Global** | every record of the table |
| **Contact** | records related to the signed-in contact through a relationship (e.g. cases where the customer is me) |
| **Account** | records related to the contact's parent account (e.g. every case of my company) |
| **Self** | the contact record of the signed-in user (my profile) |
| **Parent** | records related to records allowed by another (parent) permission: the notes of cases I can see |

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
Webapi/contact/fields  = firstname,lastname,telephone1     (never *)
```

Every call is also checked against table and column permissions, and requires the anti-forgery token (`__RequestVerificationToken` header). List columns explicitly: `*` lets a script write any column, including ones your forms never show (`parentcustomerid`, `ownerid`, status fields).

## Designing it

1. List the personas (anonymous, customer, customer admin, partner) and what each must read and change.
2. Create web roles for them; keep **Authenticated Users** minimal.
3. Grant the narrowest scope that works: Self → Contact → Account → Global (Global only for genuinely public data, Read only).
4. Use Parent permissions for child data instead of new Global ones.
5. Test as each persona with a real test contact, including direct `/_api/` calls, not just the pages.
