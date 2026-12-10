Підготуйте налаштування розгортання **продакшну**, `settings/prod.json`:

1. Змінна середовища `con_ErpApiUrl` має значення `https://erp.contoso.com/api`.
2. Змінну `con_SendInvoices` увімкнено: значення — **текст** `yes` (усі значення в цьому файлі — рядки).
3. Секрет `con_ErpApiKey` не має бути справжнім ключем. Його значення — посилання на Key Vault: `/subscriptions/…/providers/Microsoft.KeyVault/vaults/contoso-prod/secrets/erp-api-key` (крапки можна залишити або вигадати пропущену частину).
4. Посилання на підключення `con_dataverse` використовує підключення `8c1e9f72b4d04c6e8a53d7f1e2b60a94` і конектор `/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps`.

Редактор починає з файлу UAT. Від UAT не має лишитися нічого.
