See for yourself how much *business required* protects.

1. Make `telephone1` of `account` **required**.
2. Try to create an account without a phone in the app: the form refuses.
3. Now create an account `Phoneless` without a phone through the Web API:

```
POST accounts {"name":"Phoneless"}
```

It answers `204`: the record is created.
