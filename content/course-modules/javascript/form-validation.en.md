A fake form is given below; it behaves like the Client API for the methods it has. Write the namespace `Contoso.Contact` with two handlers:

- `onEmailChange(ctx)`: if the e-mail isn't empty and doesn't look like `x@y.z`, show the notification `"Check the e-mail"` with the id `"email"` on the `emailaddress1` control; otherwise clear it;
- `onSave(ctx)`: if the contact has neither an e-mail nor a phone (`telephone1`), cancel the save with `preventDefault()` and show the form notification `"Add an e-mail or a phone"` (level `"ERROR"`, id `"contact"`); otherwise clear that notification.

Remember that the platform calls the handlers without their object.

## Expected output

```text
ann@contoso.com
   emailaddress1: clear email
ann@contoso
   emailaddress1: notification email "Check the e-mail"
(empty)
   emailaddress1: clear email
save, no contacts
   form: ERROR contact "Add an e-mail or a phone"
saved: false
save, phone only
   form: clear contact
saved: true
```
