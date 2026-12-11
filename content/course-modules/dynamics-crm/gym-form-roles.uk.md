З кредитами працюють лише менеджери. У `Contoso.Account.onLoad` показуйте вкладку **Billing** (`BILLING_TAB`) користувачам із роллю `Sales Manager` або `System Administrator` і ховайте від решти.

Ролі — в `Xrm.Utility.getGlobalContext().userSettings.roles`. Перевірте як Roman і як Viktor.
