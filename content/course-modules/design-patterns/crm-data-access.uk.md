`IOrganizationService` — це універсальний шлюз: `Create`, `Retrieve`, `RetrieveMultiple`, `Update`, `Delete`, `Execute`. Якщо розкидати ці виклики з рядковими іменами атрибутів по бізнес-логіці, її важко читати й неможливо тестувати. Класичні патерни доступу до даних добре лягають на Dataverse, плюс кілька правил самої платформи.

## Імена схеми в одному місці

`"new_creditlimit"`, набраний у п'ятнадцяти файлах, тихо ламається, щойно хтось один раз помилиться. Тримайте логічні імена в **одному місці**:

- **Ранньо зв'язані класи** (early-bound), згенеровані `pac modelbuilder build`: `Account.Fields.CreditLimit`, типізовані властивості й набори параметрів як enum;
- або, з пізнім зв'язуванням через `Entity`, власноруч написаний клас констант: `AccountFields.CreditLimit = "creditlimit"`.

Обидва варіанти — це правило «жодних магічних рядків» з лекції про антипатерни, застосоване до схеми.

## Repository

Репозиторій ховає подробиці запитів за методами, названими бізнес-термінами:

```csharp
public interface IAccountRepository
{
    Account GetForCreditCheck(Guid id);
    IReadOnlyList<Account> GetOverdue(DateTime asOf);
    void SetSegment(Guid id, OptionSetValue segment);
}

public class AccountRepository : IAccountRepository
{
    private readonly IOrganizationService _service;
    public AccountRepository(IOrganizationService service) { _service = service; }

    public Account GetForCreditCheck(Guid id) =>
        _service.Retrieve(Account.EntityLogicalName, id,
            new ColumnSet(Account.Fields.CreditLimit, Account.Fields.CustomerTypeCode)).ToEntity<Account>();

    public void SetSegment(Guid id, OptionSetValue segment) =>
        _service.Update(new Entity(Account.EntityLogicalName, id) { [Account.Fields.Segment] = segment });

    // …
}
```

Бізнес-класи залежать від `IAccountRepository`, і їх тестують із підробкою. Не будуйте над Dataverse «узагальнений репозиторій» (`IRepository<T>` з `GetAll`): `IOrganizationService` уже *і є* узагальненим. Репозиторій виправдовує себе **конкретними** методами.

## Отримуйте лише потрібні стовпці

`new ColumnSet(true)` (усі стовпці) — це `SELECT *` у Dataverse: повільніше, важче, і з ним легко зробити наступну помилку.

## Оновлюйте лише те, що змінилося

```csharp
// Неправильно: надсилає назад усі стовпці
var account = service.Retrieve("account", id, new ColumnSet(true));
account["name"] = "Contoso Ltd";
service.Update(account);

// Правильно: новий Entity з id і лише зміненими стовпцями
service.Update(new Entity("account", id) { ["name"] = "Contoso Ltd" });
```

Надсилання незмінених стовпців запускає плагіни й потоки, відфільтровані на них, записує несправжні зміни в журнал аудиту й може **перезаписати значення, яке тим часом змінив хтось інший**. Оновлюйте свіжим `Entity`, що містить лише ті стовпці, які ви справді хочете змінити.

## Query Object

`QueryExpression` (і FetchXML) — хрестоматійний **Query Object**: запит — це об'єкт, який будують, передають і змінюють перед виконанням. Користуйтеся цим, а частини, що повторюються, загорніть у маленькі будівельники:

```csharp
var query = new QueryExpression("invoice") { ColumnSet = new ColumnSet("totalamount", "duedate") };
query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
query.Criteria.AddCondition("duedate", ConditionOperator.LessThan, asOf);
```

Запит повертає щонайбільше 5 000 рядків на сторінку. Код, що читає «всі» записи, має **гортати сторінки** через `PageInfo` і paging cookie, інакше він тихо зупиниться на 5 000.

## Unit of Work: ExecuteTransactionRequest

Коли кілька змін мають вдатися або не вдатися разом (замовлення та його рядки), надсилайте їх одним **`ExecuteTransactionRequest`**. Це Unit of Work: одна транзакція бази даних, яку повністю відкочують, якщо будь-який запит не вдався. Усередині плагіна він не потрібен: усе, що плагін робить у синхронному кроці, і так належить до транзакції конвеєра.

`OrganizationServiceContext` — ще один Unit of Work: він відстежує сутності, які ви приєднали й змінили, і надсилає все під час `SaveChanges()`.

## Пакети: ExecuteMultipleRequest

`ExecuteMultipleRequest` надсилає до 1 000 запитів за один виклик, кожен у **власній** транзакції, а `ContinueOnError` визначає, чи зупиняє одна помилка решту. Він для клієнтів, що завантажують дані (міграції, інтеграції), а не для плагінів, де його не рекомендують. Пакет — для меншої кількості звернень до сервера, транзакція — для «все або нічого»: не плутайте їх.

## Upsert і альтернативні ключі

Інтеграція часто знає власний ідентифікатор (`ERP-10042`), а не GUID у Dataverse. Визначте **альтернативний ключ** на цьому стовпці й використовуйте **`UpsertRequest`**:

```csharp
var account = new Entity("account", "new_erpid", "ERP-10042") { ["name"] = "Contoso" };
service.Execute(new UpsertRequest { Target = account });   // створює запис або оновлює наявний
```

Те саме повідомлення, надіслане двічі, оновлює той самий запис: операція **ідемпотентна**, і саме це робить повтори (наступна лекція) безпечними.

## Pre- і Post-образи: що насправді змінилося

У плагіні на Update Target містить стовпці, які клієнт **надіслав**, а не ті, що змінилися: форма може надіслати значення, що дорівнює старому. Щоб знайти справжні зміни, порівняйте Target із **PreImage** (Memento), а щоб побачити весь запис після збереження, накладіть Target на PreImage. Обидві речі ви напишете в практиці.

## Запам'ятайте

Імена схеми в одному місці, конкретні репозиторії, мінімальні набори стовпців, оновлення лише зміненими стовпцями, посторінкове читання, `ExecuteTransaction` для «все або нічого» й `ExecuteMultiple` для масових операцій, upsert з альтернативними ключами для ідемпотентності.
