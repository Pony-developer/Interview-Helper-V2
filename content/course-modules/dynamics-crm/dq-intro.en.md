A CRM is only as useful as its data. Two Olenas with the same email, a company typed in lower case with trailing spaces, accounts nobody can phone: each costs time, wrong reports and lost customers. Data quality is work in three directions.

## Find

Queries find most problems:

- **duplicates**: group by email or name and count. FetchXML has no `HAVING`, so you get all groups and look at the top ones;
- **gaps**: `null` in the columns that matter;
- **nonsense**: a `like` for typical mistakes, dates in the future, negative amounts.

## Repair

| Problem | Repair |
| --- | --- |
| messy values | update them: trim, case, formats |
| a duplicate | **merge**: move its children to the one that stays, copy what's missing, deactivate it |
| a gap | ask the owner, or fill in from a reliable source |

Merging by hand means: tasks, deals, cases and notes are moved first. Only then is the duplicate deactivated, with a note why. The app's **Merge** command does this for accounts, contacts, leads and cases.

## Prevent

Repairing is expensive, so stop the next mistake where it's made:

- an **alternate key**: the database refuses a second record with the same value. It can only be created when the data is clean already, and it covers *every* record, inactive ones too;
- a **plug-in** that normalizes (trims, fixes the case) and refuses near-duplicates, for every source;
- **duplicate detection rules**: the platform warns users on the form and can run jobs that list duplicates;
- **required columns** and business rules on the form for what people type.

## In an interview

- *Our CRM is full of duplicates.* What do you do this week, and what next month?
- Why can't the alternate key be created, and what do you do about it?
- What must happen before a duplicate is deactivated?
