Плагін — це код, який сервер виконує, коли запис створюють, змінюють чи видаляють. Справжні плагіни пишуть на C#. Емулятор виконує JavaScript, тож і плагіни в ньому на JavaScript, але **з тими самими іменами**: якщо напишете тут, то прочитаєте й напишете на C#.

## Поруч

Емулятор:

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

Різниться лише обгортка.

## Що ви отримуєте

| Аргумент | Це | У C# |
| --- | --- | --- |
| `context` | що сталося: повідомлення, стадія, глибина, Target | `IPluginExecutionContext` |
| `service` | читає й пише записи від імені поточного користувача | `CreateOrganizationService(context.UserId)` |
| `trace` | пише в журнал трасування | `ITracingService` |
| `systemService` (необов'язковий, 4-й) | читає й пише від імені системи | `CreateOrganizationService(null)` |

## Target

**Target** містить лише стовпці, які надіслав той, хто викликав. При Create це все заповнене, при Update — лише змінене. Тому:

- перевіряйте `target.Contains("column")` перед використанням: `target["column"]` кидає виняток, якщо стовпця немає;
- `Contains` повертає true, навіть якщо стовпець **очистили**, і тоді значення null. Перевіряйте обидва випадки.

## Типізовані значення

| Стовпець | Читання | Запис |
| --- | --- | --- |
| текст, число, так/ні | саме значення | саме значення |
| вибір | `.Value` | `new OptionSetValue(2)` |
| гроші | `.Value` | `new Money(100)` |
| lookup | `.Id`, `.LogicalName`, `.Name` | `new EntityReference("account", id)` |

Запис звичайного числа у вибір падає, як і в C#: *Incorrect attribute value type*.

## Сервіс

```javascript
const id = service.Create(entity);
service.Update(entity);
service.Delete("task", id);
const account = service.Retrieve("account", id, new ColumnSet("name", "revenue"));
const rows = service.RetrieveMultiple(query).Entities;   // QueryExpression або FetchExpression
```

Стовпця без значення в отриманому Entity просто **немає**, тож користуйтеся `GetAttributeValue`, який дає null.

## На співбесіді

- Скажіть, що є в Target при Create та при Update.
- Поясніть `Contains` і чому null усе одно треба перевіряти.
- Скажіть, навіщо плагіни пишуть трасу.
