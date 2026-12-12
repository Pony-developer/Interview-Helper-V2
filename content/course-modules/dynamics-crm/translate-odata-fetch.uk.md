Напишіть FetchXML, що повертає те саме, що й цей запит, у тому ж порядку:

```
GET contacts?$select=fullname,jobtitle&$filter=contains(jobtitle,'Sales')&$orderby=fullname
```
