Коли акаунт ставлять на credit hold, одразу створіть **завдання** з `Contoso.Account.onHold` (OnChange стовпця `creditonhold`):

- тема `Check the payments`,
- пріоритет High (2),
- стосується акаунта: `regardingobjectid_account_task@odata.bind`.

Вимкнення нічого не створює. Новий незбережений акаунт — теж: у нього ще немає id.
