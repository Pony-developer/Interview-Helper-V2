While an account is on credit hold, nobody should edit it. `Contoso.Account.freeze` runs on load and when `creditonhold` changes: lock **every** field except **Credit Hold** itself, and unlock them all when the hold is off.

`formContext.ui.controls.forEach(…)` goes through all controls; `control.getName()` tells you which one it is.
