Dataverse відповідає на те саме питання кількома мовами. Ви зустрінете їх усі, часто за один тиждень, тож тримайте цей розмовник під рукою.

| | FetchXML | OData (Web API) | SQL (лише читання, TDS) |
| --- | --- | --- | --- |
| таблиця | `<entity name="account">` | `accounts` | `FROM account` |
| стовпці | `<attribute name="name" />` | `$select=name` | `SELECT name` |
| дорівнює | `operator="eq" value="Kyiv"` | `address1_city eq 'Kyiv'` | `address1_city = 'Kyiv'` |
| вибір | `value="0"` | `statecode eq 0` | `statecode = 0` |
| lookup | `parentcustomerid` + id | `_parentcustomerid_value eq <id>` | `parentcustomerid = '<id>'` |
| містить | `like` + `%ski%` | `contains(name,'ski')` | `LIKE '%ski%'` |
| одне з | `in` + `<value>` | `Microsoft.Dynamics.CRM.In(…)` | `IN (…)` |
| порожнє | `operator="null"` | `eq null` | `IS NULL` |
| або | `<filter type="or">` | `or` | `OR` |
| сортування | `<order attribute="name" />` | `$orderby=name` | `ORDER BY name` |
| обмеження | `top="3"` | `$top=3` | `TOP 3` |
| батьківський | `<link-entity>` N:1 | `$expand=parentaccountid(…)` | `JOIN` |
| дочірні | `<link-entity>` 1:N | `$expand=contact_customer_accounts(…)` | `JOIN` |
| має дочірні | link + `distinct` або `exists` | `…/any(…)` | `EXISTS` |
| без дочірніх | outer + `null` | `not …/any(…)` | `NOT EXISTS` |
| кількість, сума | `aggregate="true"` | `$apply=groupby(…)` | `GROUP BY` |
| відносна дата | `last-x-days` | `Microsoft.Dynamics.CRM.LastXDays(…)` | `DATEADD` |

## Де живе кожна

- **FetchXML**: подання, діаграми, звіти, плагіни (`FetchExpression`) і навіть Web API (`?fetchXml=`). Найповніша мова: агрегати, скільки завгодно з'єднань.
- **OData**: усе, що говорить HTTP: інтеграції, сайти, скрипти форм (`Xrm.WebApi`).
- **QueryExpression**: плагіни та інструменти на C#, як об'єкти замість тексту.
- **SQL**: лише читання через TDS-ендпоінт (його треба ввімкнути), для аналітиків і швидких перевірок. Ніколи не пишіть через нього.

## Пастки перекладу

- **Назви.** FetchXML використовує логічні назви (`account`), URL — назви наборів сутностей (`accounts`), а lookup між ними змінює вигляд.
- **За замовчуванням inner.** `<link-entity>` — це inner join; `$expand` для lookup більше схожий на outer: угода без акаунта все одно повернеться, з `null`.
- **Фільтри на дочірніх.** В OData вони йдуть у дужки `$expand` або `any`; у FetchXML — усередину `link-entity`.
- **Немає HAVING.** Ні FetchXML, ні `$apply` не фільтрують за агрегатом так, як SQL.

Перекладайте в обидва боки, доки не зможете подумки: це улюблена вправа на співбесідах.
