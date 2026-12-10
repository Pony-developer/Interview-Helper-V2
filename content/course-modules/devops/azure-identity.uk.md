«Як моя функція входить у Dataverse?» Правильна відповідь не містить пароля.

## Три види ідентичностей в Entra ID

| | Хто | Чим входить |
| --- | --- | --- |
| **Користувач** | людина | пароль + MFA |
| **Застосунок** (service principal) | програма поза Azure | секрет, сертифікат або OIDC-федерація |
| **Managed identity** | ресурс усередині Azure | нічим! Azure робить усе сам |

## Managed identity

Azure дає ресурсу ідентичність і сам оновлює її ключі. Нема чого зберігати, губити чи замінювати.

```text
 Function ──«дай токен»──► Azure (лише зсередини цієї машини)
          ◄──── токен на годину+ ────
          ──── запит + токен ───► Key Vault / SQL / Storage / Dataverse
```

| | System-assigned | User-assigned |
| --- | --- | --- |
| Живе | разом із ресурсом | окремо |
| Спільна для кількох ресурсів | ні | так |

Код не знає, де працює: `DefaultAzureCredential` в Azure бере managed identity, а на ноутбуці — ваш власний вхід.

```csharp
var client = new SecretClient(
    new Uri("https://contoso-prod.vault.azure.net"), new DefaultAzureCredential());
KeyVaultSecret secret = await client.GetSecretAsync("erp-api-key");
```

## Надання прав: RBAC

```bash
az role assignment create \
  --assignee <identity-id> \
  --role "Key Vault Secrets User" \
  --scope /subscriptions/…/vaults/contoso-prod
```

Призначення = **хто** + **роль** + **де**. Беріть найвужчу роль і найвужчу область: `Key Vault Secrets User` на одне сховище, а не `Contributor` на підписку. Для Dataverse додайте ідентичність як **application user** і дайте роль безпеки.

## Key Vault

Зберігає секрети, ключі та сертифікати. Корисно знати:

- **Soft delete** і **purge protection** рятують від випадкового чи зловмисного видалення.
- Функція читає секрет без коду, через посилання в налаштуваннях: `@Microsoft.KeyVault(SecretUri=https://contoso-prod.vault.azure.net/secrets/erp-api-key)`.
- **Змінна середовища типу Secret** у Power Platform теж вказує на Key Vault.
- Задайте строк дії та сповіщення за 30 днів до нього.

## Популярна пастка

**Client secret** застосунку живе до двох років. Через два роки після запуску, вночі, інтеграція зупиняється, і ніхто не пам'ятає чому: `AADSTS7000222: The provided client secret keys are expired`. Рішення, від найкращого: managed identity → федерація (OIDC) → сертифікат → секрет із нагадуванням у календарі.

## На співбесіді

*«Як ви з'єднаєте Azure Function із Dataverse?»* Managed identity, додана в Dataverse як application user із мінімальною роллю; токен для URL середовища; жодних секретів. Якщо код працює поза Azure: федерація або сертифікат із Key Vault.
