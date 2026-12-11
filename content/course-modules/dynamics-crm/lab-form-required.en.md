A contact chooses the *Preferred Method of Contact* (`preferredcontactmethodcode`: 1 Any, 2 Email, 3 Phone). We need the matching address:

- **Email** → `emailaddress1` is required;
- **Phone** → `mobilephone` is required;
- anything else → neither is.

Write `Contoso.Contact.onMethod` (OnLoad and OnChange). Remember to *undo* what the previous choice did.
