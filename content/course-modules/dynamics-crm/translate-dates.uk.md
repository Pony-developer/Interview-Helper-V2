Перекладіть у FetchXML, повертаючи лише `name`:

```
GET opportunities?$select=name&$filter=Microsoft.Dynamics.CRM.LastXDays(PropertyName='createdon',PropertyValue=35)
```
