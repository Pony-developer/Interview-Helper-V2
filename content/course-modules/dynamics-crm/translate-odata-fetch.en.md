Write FetchXML that returns what this request returns, in the same order:

```
GET contacts?$select=fullname,jobtitle&$filter=contains(jobtitle,'Sales')&$orderby=fullname
```
