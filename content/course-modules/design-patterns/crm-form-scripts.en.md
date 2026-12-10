Namespacing keeps your scripts from colliding. The next practices decide whether they keep working across forms, releases and slow networks. Most of them are familiar patterns applied to the Client API.

## formContext, not Xrm.Page: pass the dependency in

`Xrm.Page` is **deprecated**. It refers to "the" form, which doesn't exist when the same script runs in a quick create form, a main form inside a dialog, or an editable grid. Instead, tick **"Pass execution context as first parameter"** when registering the handler and get the form from it:

```js
function onLoad(executionContext) {
    var formContext = executionContext.getFormContext();
    setDefaults(formContext);          // helpers receive formContext as a parameter
}
```

This is plain **dependency injection**: helpers get `formContext` from their caller instead of reaching for a global. As a bonus, you can unit-test a helper by passing a fake `formContext` object.

## Events in code: Observer

The form is an event source: OnLoad, OnSave, a column's OnChange, a tab's TabStateChange. You can register handlers in the form designer, but many teams register only `onLoad` there and **subscribe to the rest in code**:

```js
function onLoad(executionContext) {
    var formContext = executionContext.getFormContext();
    formContext.getAttribute("customertypecode").addOnChange(onCustomerTypeChange);
    formContext.data.entity.addOnSave(onSave);
}
```

All the wiring is in one file under source control, not scattered over form XML. Two details interviewers like:

- `setValue()` **does not raise OnChange**. If other handlers must react, call `attribute.fireOnChange()` after it.
- Subscribing twice means the handler runs twice: register in `onLoad` only, or call `removeOnChange` first.

## Defensive access: the field may not be on this form

A table can have several forms, and a column may be on one form but not another. `formContext.getControl("creditlimit")` returns **null** when the control isn't on the form. Guard it once in a small helper instead of everywhere:

```js
function setVisible(formContext, name, visible) {
    var control = formContext.getControl(name);
    if (control) control.setVisible(visible);
}
```

## Asynchronous calls: Promises, never synchronous XHR

`Xrm.WebApi` returns **Promises**. Synchronous `XMLHttpRequest` freezes the browser and is unsupported in Unified Interface:

```js
async function onCustomerChange(executionContext) {
    var formContext = executionContext.getFormContext();
    var customer = formContext.getAttribute("parentaccountid").getValue();
    if (!customer) return;
    try {
        var account = await Xrm.WebApi.retrieveRecord("account", customer[0].id, "?$select=creditlimit");
        formContext.getAttribute("new_creditlimit").setValue(account.creditlimit);
    } catch (e) {
        Xrm.Navigation.openErrorDialog({ message: e.message });
    }
}
```

Note the `$select`: ask only for the columns you need. OnLoad and OnSave handlers may return a Promise when the app enables asynchronous handlers, and the platform waits for it for a limited time; to cancel a save, call `executionContext.getEventArgs().preventDefault()`.

## A facade over Xrm.WebApi

Wrap Web API calls in `Contoso.Common.Api` (a **Facade**): one place for `$select` building, error dialogs, logging and retries, and one object to replace with a fake in tests.

```js
Contoso.Common.Api = (function () {
    function retrieve(table, id, columns) {
        return Xrm.WebApi.retrieveRecord(table, id, "?$select=" + columns.join(","))
            .catch(function (e) { console.error(table, id, e); throw e; });
    }
    return { retrieve: retrieve };
})();
```

## Command bar: enable rules and actions

Command bar (ribbon) buttons call your namespaced functions too: `Contoso.Account.Ribbon.approve` as the action, `Contoso.Account.Ribbon.canApprove` as a custom enable rule. Pass the **PrimaryControl** parameter, which is the `formContext` (or the grid control on a list), so the same dependency-passing style works there. Keep enable rules fast: they run often, so avoid a Web API call in every one, or cache its result.

## What belongs on the client at all

Form scripts improve the **user experience**: show, hide, default, warn early. They don't run for imports, the Web API, Power Automate or mobile offline sync. A rule that must **always** hold (credit limit can't be negative, an approved order can't change) belongs on the server, in a plug-in or a Custom API. Client checks are a convenience on top, never the only guard.

## Remember

`formContext` passed in (DI), events subscribed in code (Observer), null-safe helpers, Promises with `$select`, one Web API facade, and the real rules on the server. That's what a clean Dynamics form script looks like.
