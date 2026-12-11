Only managers work with credit. In `Contoso.Account.onLoad` show the tab **Billing** (`BILLING_TAB`) to users with the role `Sales Manager` or `System Administrator`, and hide it from everybody else.

The roles are in `Xrm.Utility.getGlobalContext().userSettings.roles`. Test as Roman and as Viktor.
