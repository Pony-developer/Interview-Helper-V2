Once a quarter the team reviews who has access to the production environment. You get an export of principals (people and application users) and of security roles, and write `review(principals, roles)`, which returns the lines of the report.

Sort the principals by name. For each one, collect the issues in this order:

1. An `application` user that has a role with `systemAdmin`: `application user with System Administrator`.
2. For each sensitive table, in the order `account`, `contact`: if any of the principal's roles grants `delete` at `Organization` depth on it, `organization-wide delete on <table>`.
3. A `user` (a person) without `mfa`: `no MFA`.
4. `lastSignInDays` over 90: `inactive for <n> days`.

Each line is `Name: OK`, or `Name: ` and the issues joined with `; `.

The last line counts the **people** (not application users) who have a System Administrator role. More than 2: `Too many system administrators: <n> (<names in the sorted order, joined with ", ">); keep 2 or fewer`. Otherwise `System administrators: <n>`.

## Expected output

```text
Anna Koval: OK
Bohdan Lys: organization-wide delete on account
Chen Wu: OK
Dana Ross: no MFA
ERP Integration: OK
Eva Marsh: organization-wide delete on account; organization-wide delete on contact; inactive for 120 days
Ivan Petrenko: OK
Migration Tool: application user with System Administrator; inactive for 200 days
Too many system administrators: 3 (Chen Wu, Dana Ross, Ivan Petrenko); keep 2 or fewer
```
