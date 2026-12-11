Більшість плагінів складається з чотирьох викликів. Тримайте цю сторінку відкритою під час практики.

## Прочитати один запис

```javascript
const account = service.Retrieve("account", id, new ColumnSet("name", "address1_city"));
const city = account.GetAttributeValue("address1_city");   // null, якщо порожньо
```

Називайте стовпці. `new ColumnSet(true)` читає всі: повільно, і не видно, що коду справді потрібно.

## Знайти записи

```javascript
const query = new QueryExpression("contact");
query.ColumnSet = new ColumnSet("fullname");
query.TopCount = 10;
query.Criteria.AddCondition("parentcustomerid", ConditionOperator.Equal, accountId);
query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
query.AddOrder("fullname", OrderType.Ascending);

for (const contact of service.RetrieveMultiple(query).Entities) { /* … */ }
```

Корисні оператори: `Equal`, `NotEqual`, `Null`, `NotNull`, `Like`, `BeginsWith`, `In`, `GreaterThan`, `LessThan`, `EqualUserId`. Якщо вам ближчий FetchXML, загорніть його: `new FetchExpression("<fetch>…")`. Тоді приєднані й агреговані стовпці приходять як `AliasedValue`.

## Змінити запис

```javascript
const update = new Entity("account", id);
update["customertypecode"] = new OptionSetValue(3);
service.Update(update);
```

**Новий** Entity лише зі зміненими стовпцями. Ніколи не оновлюйте отриманим записом: так надсилаються всі стовпці, запускаються всі кроки з фільтрами й може скасуватися чужа зміна.

## Створити та видалити

```javascript
const task = new Entity("task");
task["subject"] = "Call";
task["regardingobjectid"] = new EntityReference("account", id);
const taskId = service.Create(task);

service.Delete("task", taskId);
```

## Охоронні умови

Добрий плагін починає з пошуку причин вийти:

```javascript
const target = context.InputParameters["Target"];
const email = target.GetAttributeValue("emailaddress1");
if (!email) return;
```

Кожна така умова прибирає один рівень вкладення й одне можливе падіння.

## Запит у циклі

```javascript
for (const contact of contacts) {
  const account = service.Retrieve(…);   // 200 контактів, 200 запитів
}
```

Це найчастіше зауваження на рев'ю плагінів. Прочитайте все **одним** запитом із link-entity або зберіть id і спитайте раз через `In`.

## На співбесіді

- Оновіть один стовпець пов'язаного запису.
- Чому не `ColumnSet(true)`?
- Що таке проблема N+1 і як її уникнути?
