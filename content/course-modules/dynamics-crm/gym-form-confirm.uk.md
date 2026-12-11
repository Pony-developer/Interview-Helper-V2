Credit hold зупиняє всі замовлення клієнта, тож хай люди двічі подумають. `Contoso.Account.onHold` виконується при зміні `creditonhold`:

- **вмикають** → спитайте через `Xrm.Navigation.openConfirmDialog`; на Cancel вимкніть знову;
- **вимикають** → не питайте.

В емуляторі `answer no` змушує всі діалоги відповідати Cancel, а `answer yes` — OK.
