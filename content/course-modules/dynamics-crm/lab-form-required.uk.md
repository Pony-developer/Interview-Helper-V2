Контакт обирає *Preferred Method of Contact* (`preferredcontactmethodcode`: 1 Any, 2 Email, 3 Phone). Потрібна відповідна адреса:

- **Email** → обов'язкове `emailaddress1`;
- **Phone** → обов'язковий `mobilephone`;
- усе інше → жодне.

Напишіть `Contoso.Contact.onMethod` (OnLoad і OnChange). Не забудьте *скасувати* те, що зробив попередній вибір.
