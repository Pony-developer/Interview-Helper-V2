Since yesterday nobody can create an account, and every save is slow. A colleague registered two steps in a hurry:

```
step add FollowUpTask Create of account preoperation
step add CreditLimit Update of account postoperation
```

Find out what is wrong with each, remove them (`step remove <plugin>`) and register them properly:

- **FollowUpTask** needs the account to exist;
- **CreditLimit** should run only when `creditlimit` is sent, and refuse before the database is touched.
