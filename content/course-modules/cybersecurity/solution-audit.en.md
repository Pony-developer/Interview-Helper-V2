The interviewer gives you an exported solution and asks: "Would you let it go to production?" Turn the checklist from the previous slide into code. `audit(solution)` returns an array of findings `{ severity, item, problem }`:

| Where | What is wrong | severity | item | problem |
| --- | --- | --- | --- | --- |
| `roles` | `Delete` with the depth `Organization` | `medium` | the role | `can delete every <table>` |
| `webResources` | a call of `eval(` | `high` | the file | `runs text as code` |
| `webResources` | an assignment to `.innerHTML` | `high` | the file | `writes data as HTML` |
| `pluginSteps` | runs as `System` and doesn't check the caller | `high` | the step | `runs as System without checking the caller` |
| `tablePermissions` | the scope `Global` for `Anonymous Users` | `high` | the table | `is open to anonymous visitors` |
| `environmentVariables` | the name contains `password`, `secret`, `key` or `token` (any case), but the type isn't `Secret` | `medium` | the variable | `looks like a secret but is stored as plain text` |

Check in the order of the table. Then put `high` findings before `medium` ones and keep the order inside each group.

A tool like this finds only the obvious problems. In the interview say what it can't see: business rules, wrong data in the right field, a flow that sends too much.

## Expected output

```text
[high] cs_banner.js: writes data as HTML
[high] cs_rules.js: runs text as code
[high] CloseDeal: runs as System without checking the caller
[high] incident: is open to anonymous visitors
[medium] Sales Rep: can delete every opportunity
[medium] cs_ErpPassword: looks like a secret but is stored as plain text
Release: blocked
Empty solution: 0 finding(s)
```
