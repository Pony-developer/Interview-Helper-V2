Every platform has its own ways to go wrong. These are the ones Dynamics reviewers flag most often, and the ones interviewers ask about when they want to know whether you've maintained a real implementation.

## On the client

**Global functions in form scripts.** `function onLoad()` in the global scope collides with another library's `onLoad`. *Fix:* a publisher-prefixed namespace and the module pattern.

**`Xrm.Page` and `parent.Xrm`.** Deprecated, and wrong on quick create forms, dialogs and grids. *Fix:* `executionContext.getFormContext()`, passed to helpers.

**Touching the DOM.** `document.getElementById(...)`, jQuery on form elements, CSS hacks. The page structure isn't a supported API and changes with any release. *Fix:* only the Client API (`setVisible`, `setDisabled`, `setNotification`); for custom UI, a PCF control or a custom page.

**Synchronous requests.** `XMLHttpRequest` with `async = false` freezes the form. *Fix:* `Xrm.WebApi` and Promises.

**Validation only in JavaScript.** Imports, the API and flows never run it. *Fix:* the rule on the server; JavaScript only for a faster, friendlier warning.

## In plug-ins

**Instance fields with per-call data.** The instance is cached and shared across threads. *Fix:* local variables, a per-call context object.

**Update of the record you are already saving.** In PreOperation, `service.Update(target)` instead of changing the Target: an extra request, a second pipeline run, a potential loop. *Fix:* set the value on the Target.

**No guards, no filtering attributes.** The plug-in runs on every update of every column and does expensive work for nothing. *Fix:* filtering attributes on the step and guard clauses in the code.

**`ColumnSet(true)` and updating the retrieved entity.** All columns read, all columns written back, plug-ins triggered and audit filled with non-changes. *Fix:* the columns you need; update with a new `Entity` holding only the changes.

**Calling external systems synchronously.** An HTTP call inside a synchronous plug-in makes the user wait, keeps the transaction open, and breaks saving when the other system is down; there's also the 2-minute limit. *Fix:* an asynchronous step, Service Bus, or Power Automate.

**Swallowing exceptions.** `catch (Exception) { }` leaves half the work done and no trace. *Fix:* catch once in the base class, trace, rethrow `InvalidPluginExecutionException`.

**`ExecuteMultipleRequest` inside a plug-in.** It's for clients that load data; in a plug-in it adds load and gives you nothing, because you're already in a transaction. *Fix:* plain calls, or redesign the work as asynchronous.

## Across the solution

**Hard-coded GUIDs and URLs.** `new Guid("6f1c…")` for a team, a currency or a queue, or `https://erp-dev…` in code: they differ in every environment. *Fix:* look records up by an alternate key or a name, and keep settings in environment variables.

**Magic strings for schema names.** `"new_creditlimit"` typed in fifteen files. *Fix:* early-bound classes or a constants class.

**Business logic in five places.** The same rule in a business rule, a form script, a plug-in and two flows, each slightly different. *Fix:* one owner for each rule (usually the server), others only call it.

**Unmanaged solutions in production.** Customizations can't be removed cleanly and layers pile up. *Fix:* managed solutions built from source control, deployed through a pipeline.

**Retry without limits.** A loop that retries throttled requests immediately and forever makes the throttling worse. *Fix:* honour Retry-After, back off, cap the attempts, retry only idempotent operations.

## Remember

Most Dynamics anti-patterns come from ignoring how the platform works: one shared script scope, cached plug-in instances, the transaction around synchronous steps, service protection limits, many environments. Name the platform fact behind each one in an interview, and the fix follows naturally.
