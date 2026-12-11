Show how many **active** contacts an account has. In `Contoso.Account.onLoad` ask the server with `Xrm.WebApi.retrieveMultipleRecords` and show an INFO notification on the form:

```
Active contacts: 2
```

The contacts are those with `statecode eq 0` and `_parentcustomerid_value eq <the account's id>`. A **new** account has no id: show nothing, and don't let the script fail.
