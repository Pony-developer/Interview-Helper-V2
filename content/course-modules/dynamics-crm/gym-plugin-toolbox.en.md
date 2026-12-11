Four calls make up most plug-ins. Keep this page open while you practise.

## Read one record

```javascript
const account = service.Retrieve("account", id, new ColumnSet("name", "address1_city"));
const city = account.GetAttributeValue("address1_city");   // null when it's empty
```

Name the columns. `new ColumnSet(true)` reads all of them: slow, and it hides what the code really needs.

## Find records

```javascript
const query = new QueryExpression("contact");
query.ColumnSet = new ColumnSet("fullname");
query.TopCount = 10;
query.Criteria.AddCondition("parentcustomerid", ConditionOperator.Equal, accountId);
query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
query.AddOrder("fullname", OrderType.Ascending);

for (const contact of service.RetrieveMultiple(query).Entities) { /* … */ }
```

Useful operators: `Equal`, `NotEqual`, `Null`, `NotNull`, `Like`, `BeginsWith`, `In`, `GreaterThan`, `LessThan`, `EqualUserId`. If you prefer FetchXML, wrap it: `new FetchExpression("<fetch>…")`. Linked and aggregated columns then come as `AliasedValue`.

## Change a record

```javascript
const update = new Entity("account", id);
update["customertypecode"] = new OptionSetValue(3);
service.Update(update);
```

A **fresh** Entity with only the changed columns. Never update with the record you have retrieved: that sends every column back, starts every filtered step, and may undo somebody else's change.

## Create and delete

```javascript
const task = new Entity("task");
task["subject"] = "Call";
task["regardingobjectid"] = new EntityReference("account", id);
const taskId = service.Create(task);

service.Delete("task", taskId);
```

## Guard clauses

A good plug-in begins by finding reasons to leave:

```javascript
const target = context.InputParameters["Target"];
const email = target.GetAttributeValue("emailaddress1");
if (!email) return;
```

Each guard removes one level of nesting and one possible crash.

## The query in the loop

```javascript
for (const contact of contacts) {
  const account = service.Retrieve(…);   // 200 contacts, 200 queries
}
```

This is the most frequent finding in plug-in reviews. Read everything with **one** query and a link-entity, or collect the ids and ask once with `In`.

## In an interview

- Update one column of a related record.
- Why not `ColumnSet(true)`?
- What is the N+1 problem, and how do you avoid it?
