ERP щоночі синхронізується з CRM. `accountnumber` уже є альтернативним ключем. Напишіть запити в такому порядку, без жодного id:

1. **Прочитайте** назви та номери акаунтів, що мають **відкриту** угоду вартістю щонайменше **45 000**. Використайте `any` для зв'язку `opportunity_parent_account`.
2. `ACC-001` має новий кредитний ліміт: **75 000**.
3. `ACC-900` — новий клієнт: **Wide World Importers**, Relationship Type = Customer (`customertypecode` 3), з контактом **Ihor Savka**.
4. Створіть **завдання** `ERP sync finished`, що стосується цього акаунта. Навігаційна властивість — `regardingobjectid_account_task`.

Ключ працює і в `@odata.bind`: `/accounts(accountnumber='…')`.
