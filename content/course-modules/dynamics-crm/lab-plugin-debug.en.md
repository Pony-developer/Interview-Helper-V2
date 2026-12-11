Plug-ins fail on a server you can't see. Three things help: the trace log, the error text and the depth.

## The trace log

`trace.Trace(…)` writes a line. Open **Scripts and plug-ins**, or type `traces`:

```
✗ CheckCredit · Update account · PreOperation · depth 1
    Limit: 250000
    The credit limit can't be above 100 000.
```

The trace stays **even though the transaction was rolled back**. That's why you trace before the risky line, not after it. In a real environment tracing must be switched on (Settings → Plug-in trace log), and entries disappear after 24 hours.

## Which error is it?

| You see | It means |
| --- | --- |
| your own sentence | you threw `InvalidPluginExecutionException`: that's what the user should get |
| *Unexpected exception from plug-in (Execute)…* | a bug: something else was thrown |
| *The given key was not present in the dictionary* | `target["x"]` without `Contains` |
| *Incorrect attribute value type* | a plain number where an `OptionSetValue` or `Money` is needed |
| *… Does Not Exist* | wrong id, or the record doesn't exist **yet** (PreOperation of Create) |
| *SecLib::AccessCheckEx failed* | the current user has no right to that record |

## One failure undoes everything

A synchronous plug-in runs inside the user's transaction. If it throws, the user's change, the records your plug-in made, and the work of all other plug-ins of that save go back together. Try it: make a PostOperation plug-in create a task and then throw. There is no task.

Never swallow an error from `service` to "keep going" in a sync plug-in: in a real environment the transaction is already doomed.

## Loops and depth

A plug-in on Update of account that updates the account triggers itself. `context.Depth` grows: 1, 2, 3… After **8** the platform stops it: *…it included an infinite loop*. Ways out, the best first:

1. **Change the Target in PreOperation.** No second update, no loop, and faster.
2. **Filtering attributes**, so that your own update doesn't match.
3. **Update only if the value differs.**
4. `if (context.Depth > 1) return;` is the emergency brake. It also stops your plug-in when *another* plug-in or a flow legitimately changes the record, so use it last and say why.

## In an interview

- What's the difference between an `InvalidPluginExecutionException` and any other exception?
- What happens to the trace when the transaction is rolled back?
- Your plug-in ends in an infinite loop. List the fixes, and say why a Depth check is the weakest.
