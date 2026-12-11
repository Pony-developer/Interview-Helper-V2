Sooner or later somebody hands you a spreadsheet: *please load this into CRM*. The first load is easy. The second one, after half of it failed, is where the craft begins.

## Load it twice

A load is **idempotent** when running it twice gives the same result as running it once. `POST` isn't: it creates duplicates. `PATCH` by an **alternate key** is:

```
PATCH accounts(accountnumber='ACC-200')
{ "name": "Relecloud" }
```

Run it ten times: there's one Relecloud. So before any load find, or create, a key for every table.

## The order

A lookup needs a record to point at, so load from the **parents down**:

1. reference data (currencies, categories),
2. accounts,
3. contacts,
4. opportunities and cases,
5. activities and notes.

## The circle

An account points at its primary contact, and the contact points at its account. Whichever you load first, the other one is missing. Break the circle in three passes:

1. accounts, *without* the primary contact;
2. contacts, with their account;
3. accounts again: only the primary contact.

The same goes for a hierarchy: parent accounts first, or all accounts first and the parents in a second pass.

## Keys work in lookups too

```
"parentcustomerid_account@odata.bind": "/accounts(accountnumber='ACC-200')"
```

You never need to look an id up.

## Only create, only update

| Header | Use when |
| --- | --- |
| *(none)* | the spreadsheet is the truth: create or overwrite |
| `If-None-Match: *` | users may have changed it since: create, never overwrite |
| `If-Match: *` | it must exist already: update, never create |

## Duplicates

When the same company turned up twice, don't hurry to delete:

1. choose the record that stays;
2. move the children to it: contacts, deals, cases, tasks;
3. copy over values that only the other one has;
4. **deactivate** the other one, with the history on it.

The app has a *Merge* command for accounts, contacts, leads and cases that does all of this.

## Big loads

For thousands of rows use the **CreateMultiple**, **UpdateMultiple** and **UpsertMultiple** messages, send several requests at once, obey *429 Too Many Requests*, and if the business agrees, **bypass** custom logic for the time of the load. Afterwards compare: counts and sums on both sides.

## In an interview

- What does *idempotent* mean, and how do you get there?
- Load accounts that point at contacts that point at accounts.
- What do you check after a migration?
