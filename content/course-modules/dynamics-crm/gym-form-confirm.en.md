Credit hold stops all orders of a customer, so make people think twice. `Contoso.Account.onHold` runs when `creditonhold` changes:

- it's turned **on** → ask with `Xrm.Navigation.openConfirmDialog`; on Cancel turn it off again;
- it's turned **off** → don't ask.

In the emulator, `answer no` makes every dialog answer Cancel, and `answer yes` OK.
