When the user chooses an **Account** on an opportunity, fill in **Contact** with the account's primary contact. Write `Contoso.Opportunity.onAccount`, attached to OnChange of `parentaccountid`.

- The account has no primary contact → empty the contact.
- The user cleared the account → empty the contact.

Adventure Works has no primary contact, so you can test that.
