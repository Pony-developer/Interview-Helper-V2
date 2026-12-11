Рідкісніші запити, що заощаджують багато роботи, коли їх знаєш.

## Порахувати, не завантажуючи

```
GET contacts?$filter=statecode eq 0&$count=true&$top=1
```

`@odata.count` дає кількість *усіх* відповідних рядків, хоч би скільки ви взяли. Справжнє середовище рахує так до **5000**. Для більшого — `RetrieveTotalRecordCount` або агрегат.

## Підписи разом зі значеннями

```
GET accounts?$select=name,industrycode,_primarycontactid_value
Prefer: odata.include-annotations="*"
```

Кожен вибір, дата, сума й lookup приходить із другою властивістю, `…@OData.Community.Display.V1.FormattedValue`: *Technology*, *Olena Koval*. Часто це рятує від `$expand`.

## З дочірніми записами чи без

```
GET accounts?$filter=contact_customer_accounts/any()
GET accounts?$filter=not contact_customer_accounts/any()
GET accounts?$filter=opportunity_parent_account/any(o:o/statecode eq 0)
```

`any()` без умови означає *має хоча б один*. `all(…)` — *кожен із них*, і для акаунта без жодного це теж правда.

## Відносні дати

```
GET opportunities?$filter=Microsoft.Dynamics.CRM.NextXMonths(PropertyName='estimatedclosedate',PropertyValue=2)
GET tasks?$filter=Microsoft.Dynamics.CRM.Today(PropertyName='scheduledend')
```

Оператори FetchXML є тут як **функції запиту**: `LastXDays`, `ThisMonth`, `EqualUserId`, `In`, `Between`…

## Як називається ця таблиця?

```
GET EntityDefinitions(LogicalName='new_branch')
GET EntityDefinitions(LogicalName='new_branch')/Attributes
```

Перший запит дає `EntitySetName` для URL та основні стовпці, другий — усі стовпці з типами. Не вгадуйте множину: *opportunity* → `opportunities`, *new_branch* → `new_branches`.

## Одне значення

```
GET    accounts(<id>)/telephone1
PUT    accounts(<id>)/telephone1      { "value": "+380…" }
DELETE accounts(<id>)/telephone1      (очищає)
```

## Один зв'язок

```
POST   accounts(<id>)/contact_customer_accounts/$ref    { "@odata.id": "/contacts(<id>)" }
PUT    accounts(<id>)/primarycontactid/$ref             { "@odata.id": "/contacts(<id>)" }
DELETE accounts(<id>)/primarycontactid/$ref
```

POST додає до **колекції**, PUT встановлює **одиничний** зв'язок, а DELETE прибирає зв'язок, але не запис.

## Прив'язані дії

```
POST leads(<id>)/Microsoft.Dynamics.CRM.QualifyLead
{ "CreateAccount": true, "CreateContact": true, "CreateOpportunity": true, "Status": 3 }
```

*Прив'язані* (bound) дії належать запису, тож ідуть за його URL; *неприв'язані*, як-от `WinOpportunity`, стоять окремо.
