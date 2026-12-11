Every night an ERP sends customers, identified by `accountnumber`, which is already an alternate key. Write three `PATCH` requests by the key:

1. `ACC-001` has a new phone: `telephone1` is `+380 44 999 9999`.
2. `ACC-777` is **new**: the name `Margie's Travel`, the phone `+380 44 777 0000`.
3. `ACC-888` gets the phone `+380 44 888 0000`, but **only if it exists**: an account without a name must not appear. It doesn't exist, so expect 404.
