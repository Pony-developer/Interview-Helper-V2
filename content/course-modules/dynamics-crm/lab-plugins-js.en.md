A plug-in is code that the server runs when a record is created, changed or deleted. Real ones are written in C#. The emulator runs JavaScript, so its plug-ins are JavaScript too, but with **the same names**: if you can write one here, you can read and write the C# one.

## Side by side

The emulator:

```javascript
plugin("CheckCredit", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (!target.Contains("creditlimit")) return;

  const limit = target.GetAttributeValue("creditlimit");
  trace.Trace("Limit: {0}", limit ? limit.Value : "empty");
  if (limit && limit.Value > 100000) {
    throw new InvalidPluginExecutionException("The credit limit can't be above 100 000.");
  }
});
```

C#:

```csharp
public class CheckCredit : IPlugin
{
    public void Execute(IServiceProvider provider)
    {
        var context = (IPluginExecutionContext)provider.GetService(typeof(IPluginExecutionContext));
        var trace = (ITracingService)provider.GetService(typeof(ITracingService));
        var target = (Entity)context.InputParameters["Target"];
        if (!target.Contains("creditlimit")) return;

        var limit = target.GetAttributeValue<Money>("creditlimit");
        trace.Trace("Limit: {0}", limit?.Value);
        if (limit != null && limit.Value > 100000m)
            throw new InvalidPluginExecutionException("The credit limit can't be above 100 000.");
    }
}
```

Only the wrapping differs.

## What you get

| Argument | Is | In C# |
| --- | --- | --- |
| `context` | what happened: message, stage, depth, Target | `IPluginExecutionContext` |
| `service` | reads and writes records, as the current user | `CreateOrganizationService(context.UserId)` |
| `trace` | writes to the trace log | `ITracingService` |
| `systemService` (optional, 4th) | reads and writes as the system | `CreateOrganizationService(null)` |

## The Target

The **Target** holds only the columns the caller sent. On Create that's everything that was filled in; on Update only what changed. Therefore:

- check with `target.Contains("column")` before you use it: `target["column"]` throws when the column isn't there;
- `Contains` is true even when the caller **cleared** the column, and then the value is null. Check for both.

## Typed values

| Column | Read | Write |
| --- | --- | --- |
| text, number, yes/no | the value itself | the value itself |
| choice | `.Value` | `new OptionSetValue(2)` |
| money | `.Value` | `new Money(100)` |
| lookup | `.Id`, `.LogicalName`, `.Name` | `new EntityReference("account", id)` |

Writing a plain number into a choice fails, exactly as it would in C#: *Incorrect attribute value type*.

## The service

```javascript
const id = service.Create(entity);
service.Update(entity);
service.Delete("task", id);
const account = service.Retrieve("account", id, new ColumnSet("name", "revenue"));
const rows = service.RetrieveMultiple(query).Entities;   // QueryExpression or FetchExpression
```

A column with no value is simply **missing** from the Entity you get back, so use `GetAttributeValue`, which gives null.

## In an interview

- Say what is in the Target on Create and on Update.
- Explain `Contains` and why null still needs a check.
- Say why plug-ins trace.
