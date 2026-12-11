"He has to see it" can be solved in five ways. Choose the smallest that does the job.

| The wish | Tool | In the emulator |
| --- | --- | --- |
| Everybody in this job may… | change the **role** | `role set` |
| This person may do one thing more | an **additional role** | `role add`, `role assign` |
| This person may see one record | **share** it | `share` |
| This group works on those records | a **team** | `team add`, `team member` |
| Nobody but… may see this column | **column security** | `secure`, `allow` |

## Why not always the role?

A role works for everyone who has it, forever. "Let's give Salesperson Organization read" for one colleague's holiday is how systems end up with no security at all.

## Why not always sharing?

Every share is a row in a table (`PrincipalObjectAccess`). A hundred shares are fine; millions slow down every query. And sharing has a rule: it only **widens** a privilege the user already has. Someone without any Read on accounts can't be helped by a share.

## Teams

There are two kinds worth knowing:

- an **owner team** can own records and *have security roles*. Members get what the team's roles allow, seen from the **team's business unit**. Put Roman into a team of Sales Lviv, and he can read Lviv's accounts without moving there;
- an **access team** has no roles; it's a convenient way to share one record with several people.

```
team add "Lviv Helpers" "Sales Lviv"
team member "Lviv Helpers" "Roman Petrenko"
role add "Account Reader"
role set "Account Reader" account read bu
role assign "Account Reader" "Lviv Helpers"
```

## Columns

Roles work on rows. To hide a **column**, secure it and allow the right people. For all the others its value comes back as *null*, with no error. That goes for the Web API, reports and forms alike, so remember it when a plug-in running as the user finds an "empty" field.

## Hiding isn't security

Hiding a field with a script or a business rule, or leaving it off the form, protects nothing: the Web API still returns it.

## In an interview

- A user must see one record of another unit. Your options, the best first?
- Why can too many shares be a problem?
- How does an owner team give access across business units?
- Why isn't hiding a field on a form secure?
