Form scripts in Dynamics 365 are JavaScript **web resources**. Every library you add to a form is loaded into the **same global scope**, together with the libraries of other teams, managed solutions and ISVs. The handler you type in the form designer (`onLoad`, `Contoso.Account.Form.onLoad`) is just a name the platform looks up in that global scope. So the first Dynamics-specific pattern is about not stepping on each other: **namespacing**.

## The problem: everything is global

```js
// contoso_/js/account.js
function onLoad(executionContext) { /* show credit fields */ }

// fabrikam_/js/account.js, from a solution someone installed
function onLoad(executionContext) { /* set default country */ }
```

Both files declare a global `onLoad`. Whichever library loads **last silently wins**, and both handlers on the form now run the same function. No error, no warning: a field just stops behaving on Tuesday after an ISV update. Global helpers (`formatPhone`, `isEmpty`, `API_URL`) collide the same way.

## The namespacing pattern

Hang everything from **one global object named after your publisher prefix**, then nest by table and by area:

```js
var Contoso = window.Contoso || {};
Contoso.Account = Contoso.Account || {};

Contoso.Account.Form = {
    onLoad: function (executionContext) { /* … */ },
    onCustomerTypeChange: function (executionContext) { /* … */ },
};
```

- `window.Contoso || {}` reuses the namespace if another Contoso library has already created it, instead of replacing it (and wiping that library's functions).
- The form handler is registered as **`Contoso.Account.Form.onLoad`**, with "Pass execution context as first parameter" ticked.
- Only **one** global name (`Contoso`) is added per publisher, and the publisher prefix makes it unlikely to clash.

A common layout:

| Namespace | File (web resource) | What's inside |
|---|---|---|
| `Contoso.Common` | `contoso_/js/common.js` | shared helpers: Web API wrapper, notifications, constants |
| `Contoso.Account.Form` | `contoso_/js/account.form.js` | account form events |
| `Contoso.Account.Ribbon` | `contoso_/js/account.ribbon.js` | command bar actions and enable rules |
| `Contoso.Contact.Form` | `contoso_/js/contact.form.js` | contact form events |

Name the files after the namespace: when a handler fails in the console, you know which file to open.

## The module pattern: private inside, small API outside

A namespace object alone makes every helper public and overwritable. Wrap the library in an **immediately invoked function** (an IIFE) and return only what the form needs. This is the **revealing module pattern**:

```js
var Contoso = window.Contoso || {};
Contoso.Account = Contoso.Account || {};

Contoso.Account.Form = (function () {
    "use strict";

    // private: nobody outside can see or overwrite these
    var Fields = Object.freeze({ CustomerType: "customertypecode", CreditLimit: "creditlimit" });
    var CustomerType = Object.freeze({ Standard: 1, Gold: 3 });

    function toggleCreditFields(formContext) {
        var type = formContext.getAttribute(Fields.CustomerType).getValue();
        var control = formContext.getControl(Fields.CreditLimit);
        if (control) control.setVisible(type === CustomerType.Gold);
    }

    // public: the handlers registered on the form
    function onLoad(executionContext) {
        var formContext = executionContext.getFormContext();
        formContext.getAttribute(Fields.CustomerType).addOnChange(onCustomerTypeChange);
        toggleCreditFields(formContext);
    }

    function onCustomerTypeChange(executionContext) {
        toggleCreditFields(executionContext.getFormContext());
    }

    return { onLoad: onLoad };
})();
```

What it gives you:

- **Encapsulation**: `toggleCreditFields` and the constants are closed over, not global. Another script can't break them by accident.
- **A clear public API**: the `return` statement lists everything the form designer may reference. Anything not returned is free to change.
- **Constants instead of magic values**: logical names and option set values live in one frozen object, not in twenty string literals.
- `"use strict"` inside the function applies only to your code.

## Sharing code between libraries

Put shared helpers in `Contoso.Common` and add that library to the form **before** the libraries that use it, or declare it as a **dependency** of the web resource so the platform loads it for you. Code then calls `Contoso.Common.Api.retrieve(…)`, never a bare global.

## TypeScript and bundlers

Most teams today write form scripts in **TypeScript** with the `@types/xrm` typings. A TypeScript `namespace` compiles to exactly the IIFE above:

```ts
namespace Contoso.Account.Form {
    const CreditLimit = "creditlimit";              // not exported: private
    export function onLoad(executionContext: Xrm.Events.EventContext): void {
        const formContext = executionContext.getFormContext();
        // …
    }
}
```

With a bundler (webpack, esbuild, Vite), you write ES modules and let the bundler expose a single global, for example webpack's `output.library: ["Contoso", "Account", "Form"]`. The idea is the same: one global per publisher, everything else private.

## Remember

Name the problem in an interview: "all form libraries share one global scope, so we put everything under a publisher-prefixed namespace like `Contoso.Account.Form`, use the module pattern to keep helpers private, and register handlers by their full name". That one sentence shows you have shipped real client code on the platform.
