Roman wants to open a case for his customer **Contoso**, but gets an error. Let **salespeople** create cases **of their own**.

Try it as Roman first:

```
POST incidents {"title":"Test","customerid_account@odata.bind":"/accounts(acc00000-0000-4000-8000-000000000001)"}
```

Give a privilege, try again, read the *next* error. Salesperson already has Append To on accounts. Grant no more than needed: changing cases isn't part of it.
