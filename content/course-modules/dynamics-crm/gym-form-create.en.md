When somebody puts an account on credit hold, create a **task** at once, from `Contoso.Account.onHold` (OnChange of `creditonhold`):

- subject `Check the payments`,
- High priority (2),
- regarding the account: `regardingobjectid_account_task@odata.bind`.

Turning the hold off creates nothing. Neither does a new, unsaved account: it has no id to refer to.
