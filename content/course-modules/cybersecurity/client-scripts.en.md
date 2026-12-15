The model-driven app runs in the user's browser, and the user controls the browser. Everything your form scripts do can be skipped, changed or replayed: the developer tools are one key away, and the Web API is reachable without the form at all.

## What client scripts are for, and what they are not

| Client-side (form scripts, business rules with form scope, ribbon rules) | Server-side (security roles, column security, plug-ins, table-scoped business rules, custom API privileges) |
| --- | --- |
| guide the user: show, hide, require, default values | decide what is allowed |
| fast feedback before saving | enforce the rule whatever the client |
| run only in that form, in that app | run for every client: forms, Web API, SDK, flows, imports, Excel, mobile |

So **hiding is not securing**:

- `formContext.getControl("salary").setVisible(false)` hides a control. The value is still in the form's data, in views, in Advanced Find, in Excel exports and in every Web API response the user can make.
- A disabled field can be changed through the Web API or bulk edit.
- A required field enforced by script is skipped by imports, flows and integrations.
- A ribbon button hidden by an enable rule doesn't stop the action it triggers from being called directly.

Real controls for these cases: **column security** for the salary, the **Write privilege** (or a plug-in) for who may change a field, **table-scoped business rules or plug-ins** for required data and limits, and a **custom API with an execute privilege** for actions.

## Everything is "the user"

`Xrm.WebApi` calls run with the signed-in user's privileges. That is good: a script can never do more than the user can. It also means that anything a script can do, the user can do by hand with the same API. If a script "temporarily" assigns a record to a team the user isn't in, or creates a record of a type the user shouldn't create, the user had that privilege all along; fix the role, not the script.

## Things that don't belong in a form script

- **Secrets.** API keys, client secrets, shared passwords. Everything in a web resource is downloadable by every user (and cached in their browsers). Call external services through a custom API, a plug-in or an Azure Function that holds the secret on the server.
- **Security decisions.** "If the user has role X, allow the discount": that check runs where the user can edit it. Make it server-side and let the script only reflect it in the UI.
- **Trusting data from other users.** Text from records is untrusted input: never put it into `innerHTML`, `eval` or URLs without encoding.
- **Unsupported DOM access.** Reaching into the app's HTML (`parent.document`, jQuery on the form) is unsupported, breaks on updates and often requires weakening CSP. Use the Client API.

## Safe patterns in form scripts

```js
async function onLoad(executionContext) {
  const formContext = executionContext.getFormContext();
  // UI only: the real protection is column security on contoso_salary
  const canSeeSalary = formContext.getAttribute("contoso_salary")?.getUserPrivilege().canRead;
  formContext.getControl("contoso_salary")?.setVisible(Boolean(canSeeSalary));
}

function openRelated(formContext) {
  const id = formContext.data.entity.getId().replace(/[{}]/g, "");
  // pass data as a parameter, never build HTML or script from it
  Xrm.Navigation.openWebResource("contoso_/pages/summary.html", { height: 600, width: 800 }, "id=" + encodeURIComponent(id));
}
```

- Use `getUserPrivilege()` on attributes to reflect column security in the UI.
- Pass ids, not data, to dialogs and web resources; let them read the record through the Web API with the user's rights.
- Use `Xrm.Navigation.openUrl` only with URLs you built from trusted parts.
- Prefer `===`, `"use strict"`, and no `eval` / `new Function` / string timers: solution checker flags them, and CSP blocks them.
