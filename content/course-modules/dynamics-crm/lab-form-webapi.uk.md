Покажіть, скільки **активних** контактів має акаунт. У `Contoso.Account.onLoad` запитайте сервер через `Xrm.WebApi.retrieveMultipleRecords` і покажіть на формі повідомлення INFO:

```
Active contacts: 2
```

Потрібні контакти зі `statecode eq 0` та `_parentcustomerid_value eq <id акаунта>`. У **нового** акаунта id немає: нічого не показуйте, і хай скрипт не падає.
