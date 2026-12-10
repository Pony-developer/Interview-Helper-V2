The earlier lecture showed the patterns *inside* the platform: the pipeline is a Chain of Responsibility, `PluginBase` is a Template Method. This one is about the practices that make your own plug-ins correct under load and easy to change. Most of them come from one fact about how the platform runs plug-ins.

## Plug-ins must be stateless

The platform **creates a plug-in instance once, caches it and reuses it** for many operations, possibly on several threads at the same time. The constructor doesn't run per call. So this is a real bug, not a style issue:

```csharp
public class AccountPlugin : IPlugin
{
    private Entity _target;                     // shared by every operation that uses this instance!

    public void Execute(IServiceProvider serviceProvider)
    {
        var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));
        _target = (Entity)context.InputParameters["Target"];
        // another thread can replace _target right here
    }
}
```

Keep everything per-call in **local variables** or in a per-call object (the `LocalContext` your `PluginBase` creates). Fields are fine only for read-only values set in the constructor, such as the step configuration. This is the same rule as for a Singleton service in ASP.NET Core.

## Configuration through the constructor

A plug-in step can carry an **unsecure** and a **secure configuration** string. The platform passes them to a constructor with two string parameters:

```csharp
public class SyncPlugin : PluginBase
{
    private readonly string _settings;          // read-only, so sharing the instance is safe

    public SyncPlugin(string unsecureConfig, string secureConfig)
    {
        _settings = unsecureConfig;
    }
}
```

The secure configuration isn't exported with the solution, so secrets don't travel between environments. (The next lectures compare this with environment variables.)

## Guard clauses first

A plug-in should **check that it's running where it was meant to** before doing any work, and leave quietly otherwise:

```csharp
protected override void ExecuteCore(LocalContext local)
{
    var context = local.Context;
    if (context.MessageName != "Update" || context.Stage != 20 || context.PrimaryEntityName != "account") return;
    if (!(context.InputParameters["Target"] is Entity target)) return;
    if (!target.Contains("creditlimit")) return;        // only react to the field we care about
    // … the work
}
```

The guards protect you from wrong step registrations (someone registers it on Create as well), and they document the assumptions. Pair the attribute check with **filtering attributes** on the Update step, so the platform doesn't even call the plug-in when unrelated fields change.

## Loops: Depth and SharedVariables

A plug-in that updates a record can trigger itself, or a chain of plug-ins can call each other. `context.Depth` grows with each nested call, and the platform stops a chain that gets too deep (8 by default). Ways to prevent loops, from best to bluntest:

1. **Don't cause the extra update at all**: in PreOperation, change the Target (below).
2. **Filtering attributes**, plus updating only fields whose value really changes.
3. A flag in **`context.SharedVariables`**, which travel with the operation through the pipeline, to say "already handled".
4. `if (context.Depth > 1) return;`: simple, but it also skips legitimate calls from workflows and other plug-ins. Use it knowingly.

## PreOperation: change the Target, don't call Update

In **PreOperation**, the Target is the data about to be saved, inside the database transaction. Changing it is free:

```csharp
target["new_segment"] = new OptionSetValue(revenue > 1_000_000m ? 3 : 1);   // saved with the same operation
```

Calling `service.Update` on the same record instead costs another request, runs the whole pipeline again (and maybe your plug-in, hello loops) and writes a second audit entry. Use **PreValidation** for cheap checks that should fail before the transaction starts, **PreOperation** to validate and set values on the record itself, **PostOperation** for work that needs the saved record (its id on Create, related records).

## Thin plug-in, fat service

Keep the `IPlugin` class a thin adapter: read the context, call a plain class that holds the business logic, write the result back.

```csharp
protected override void ExecuteCore(LocalContext local)
{
    var target = local.Target;
    var service = new CreditPolicy(new AccountRepository(local.OrganizationService));
    service.Check(target.Id, target.GetAttributeValue<Money>("creditlimit"));
}
```

`CreditPolicy` knows nothing about `IServiceProvider` or the pipeline. It's tested with a fake repository in milliseconds, and the same class can be reused by a Custom API or an Azure Function. This is the **Adapter** idea plus **DI by hand**: the plug-in adapts the platform's calling convention to your own code.

## Errors and tracing

- Throw **`InvalidPluginExecutionException`** with a message for the user for business errors; it rolls back a synchronous operation.
- Catch unexpected exceptions **once**, in `PluginBase`, write the details to **`ITracingService`**, and rethrow a friendly `InvalidPluginExecutionException`. Never swallow them: a plug-in that hides an error leaves half-done data behind.
- Trace the decisions ("skipped: credit limit not changed"), not every line. The trace appears in the plug-in trace log and in the error details.

## Keep it short

Synchronous plug-ins run while the user waits and inside the transaction, and every plug-in has a **2-minute** limit. Long or external work (calling an API, generating documents) goes to an **asynchronous** step, a Service Bus message or Power Automate.

## Remember

Stateless instance, configuration read in the constructor, guard clauses and filtering attributes, change the Target in PreOperation, a thin plug-in over a testable service, one place for error handling. In the practice you'll write exactly that.
