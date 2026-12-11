Load this spreadsheet. `accountnumber` of account and `emailaddress1` of contact are alternate keys.

| Number | Account | City | Parent account | Primary contact |
| --- | --- | --- | --- | --- |
| ACC-200 | Relecloud | Dnipro | | |
| ACC-201 | Relecloud West | Lviv | ACC-200 | iryna@relecloud.example |

| Email | Contact | Company | Job title |
| --- | --- | --- | --- |
| iryna@relecloud.example | Iryna Savka | ACC-201 | |
| olena@contoso.example | *(already in CRM)* | | Commercial Director |

It must be safe to run **twice**: use `PATCH` by key everywhere, no `POST` and no ids. Think of the order, because the account and its primary contact point at each other.
