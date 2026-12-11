Читання — це половина роботи. Ось друга.

| Метод | URL | Що робить | Успіх |
| --- | --- | --- | --- |
| `POST` | `accounts` | створює | 204, id у заголовку `OData-EntityId` |
| `PATCH` | `accounts(<id>)` | змінює **лише надіслані стовпці** | 204 |
| `DELETE` | `accounts(<id>)` | видаляє | 204 |

З `Prefer: return=representation` новий запис повернеться у відповіді (201).

## Lookup-поля: @odata.bind

Записати lookup за його власною назвою не можна. Використайте **навігаційну властивість** з `@odata.bind` та URL запису:

```
POST contacts
{
  "lastname": "Hrom",
  "parentcustomerid_account@odata.bind": "/accounts(acc00000-0000-4000-8000-000000000002)"
}
```

Чому `parentcustomerid_account`? У справжньому продукті компанією може бути акаунт *або* контакт, тож назва уточнює. У звернення є `customerid_account` і `customerid_contact`; простий lookup на кшталт `primarycontactid` зберігає назву.

## Кілька записів одразу

**Deep insert** створює батьківський запис із дочірніми, усе або нічого:

```
POST accounts
{
  "name": "Coho Winery",
  "contact_customer_accounts": [ { "lastname": "Bilyk" } ]
}
```

## Розв'язати

```
DELETE accounts(<id>)/primarycontactid/$ref
```

Зверніть увагу на `$ref`: видаляється **зв'язок**, а не контакт.

## Upsert

`PATCH` за ключем, якого немає, **створює** запис. Цим керують два заголовки:

| Заголовок | Наслідок |
| --- | --- |
| немає | оновити або створити |
| `If-Match: *` | лише оновити: 404, якщо запису немає |
| `If-None-Match: *` | лише створити: 412, якщо запис уже є |

## Не затріть роботу колеги

Ви прочитали запис, думали п'ять хвилин і зберегли. Тим часом його змінив хтось інший. Надішліть назад прочитаний ETag:

```
PATCH accounts(<id>)
If-Match: W/"100001"
{ "revenue": 1 }
```

Якщо запис відтоді змінився, відповідь — **412 Precondition Failed**, і нічого не втрачено. Це **оптимістична конкурентність**.

## Дії

Деякі операції — більше, ніж зміна стовпців:

```
POST WinOpportunity
{
  "Status": 3,
  "OpportunityClose": {
    "subject": "Signed",
    "opportunityid@odata.bind": "/opportunities(<id>)"
  }
}
```

`CloseIncident` схожа, з `IncidentResolution` та `incidentid@odata.bind`. Кваліфікація *прив'язана* до ліда: `POST leads(<id>)/Microsoft.Dynamics.CRM.QualifyLead`. **Функції** лише читають, тож використовують GET: `GET WhoAmI`.

## На співбесіді

- Як встановити lookup у POST? Як його очистити?
- Чим `DELETE contacts(<id>)` відрізняється від `DELETE …/$ref`?
- Поясніть upsert, `If-Match: *` та `If-Match` з ETag.
