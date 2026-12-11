**CheckCredit** runs before an account is created or updated. A credit limit above **100 000** must be refused with a message that mentions the `credit limit`.

Think of these cases:

- an update that doesn't send `creditlimit` at all (only the phone, say);
- an update that clears the limit;
- exactly 100 000, which is fine.
