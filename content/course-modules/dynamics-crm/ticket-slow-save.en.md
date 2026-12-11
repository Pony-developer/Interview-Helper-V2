> **From:** everybody. Saving an account takes ten seconds, even if we only correct a phone number.

Two plug-ins are registered on every update of an account: **SendToErp** (slow, the ERP needs only `name` and `accountnumber`) and **CheckNumber** (refuses a malformed `accountnumber`). Look at `steps` and register them anew:

- the user doesn't wait for the ERP;
- neither runs when a column it doesn't care about is changed;
- a bad number is refused *before* anything is written or sent.
