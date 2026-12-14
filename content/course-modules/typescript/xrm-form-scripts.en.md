Form scripts are JavaScript web resources that run on Dynamics 365 forms. Writing them in TypeScript gives you autocompletion for the whole Client API and catches the classic mistakes before the solution is imported: a misspelled method, a forgotten `null` check, a number passed where a lookup is expected.

## The setup

```bash
npm init -y
npm i -D typescript @types/xrm esbuild
npx tsc --init
```

`@types/xrm` describes the global `Xrm` object and its namespaces: `Xrm.Events`, `Xrm.FormContext`, `Xrm.Attributes`, `Xrm.Controls`, `Xrm.WebApi`, `Xrm.Navigation`.

## A typed OnLoad handler

```ts
// src/account.ts
export function onLoad(executionContext: Xrm.Events.EventContext): void {
  const formContext = executionContext.getFormContext();

  const name = formContext.getAttribute<Xrm.Attributes.StringAttribute>("name");
  const revenue = formContext.getAttribute<Xrm.Attributes.NumberAttribute>("revenue");
  if (!name || !revenue) return; // the column isn't on this form

  name.addOnChange(onNameChange);
  if ((revenue.getValue() ?? 0) > 1_000_000) {
    formContext.ui.setFormNotification("Key account", "INFO", "key-account");
  }
}

function onNameChange(executionContext: Xrm.Events.EventContext): void {
  const formContext = executionContext.getFormContext();
  const name = formContext.getAttribute<Xrm.Attributes.StringAttribute>("name");
  name?.setValue(name.getValue()?.trim() ?? null);
}
```

- The type argument of `getAttribute` picks the right attribute type: `StringAttribute`, `NumberAttribute`, `OptionSetAttribute`, `LookupAttribute`, `DateAttribute`, `BooleanAttribute`.
- `getValue()` can return `null` for an empty column; the types make you handle it.
- At run time `getAttribute` returns `null` when the column isn't on the form, so check it whatever the typings say.

## Typing your own column names

String names are the weak spot: `"revnue"` compiles. Keep them in one place:

```ts
const Account = {
  name: "name",
  revenue: "revenue",
  industry: "industrycode",
} as const;

const revenue = formContext.getAttribute<Xrm.Attributes.NumberAttribute>(Account.revenue);
```

Community tools (for example XrmDefinitelyTyped) go further and generate typings for every table and form of your environment.

## Web API calls

```ts
type AccountRow = { name: string; revenue: number | null };

const id = formContext.data.entity.getId().replace(/[{}]/g, "");
const row = (await Xrm.WebApi.retrieveRecord("account", id, "?$select=name,revenue")) as AccountRow;
```

The Web API returns untyped data. A cast documents what you expect; validate it if a mistake would be costly.

## From modules to a web resource

The platform loads one JavaScript file and calls the function you name in the form properties, such as `Contoso.Account.onLoad`. Bundle your modules into a single file that exposes a global:

```bash
npx esbuild src/account.ts --bundle --format=iife --global-name=Contoso.Account --outfile=dist/contoso_account.js
```

Upload `dist/contoso_account.js` as the web resource, register `Contoso.Account.onLoad` as the OnLoad handler and tick **Pass execution context as first parameter**.

Older projects use `namespace Contoso.Account { export function onLoad(...) {} }` instead of a bundler. It works, but modules plus a bundler let you share code, write unit tests and import npm packages.

## Testing

Because the handlers take an `EventContext`, they can be unit-tested with a fake one, in Vitest or Jest, without a browser or an environment, the same way you'll test a PCF control in the practice.
