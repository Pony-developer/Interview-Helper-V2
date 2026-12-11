Web API — це спосіб, у який із Dynamics спілкується все зовнішнє: сайти, інтеграції, потоки й ваші скрипти форм. В емуляторі запити надсилають просто з консолі або редактора.

## Запит

```
GET accounts?$select=name,revenue&$filter=statecode eq 0&$orderby=revenue desc&$top=3
```

Початок, `https://<org>.crm4.dynamics.com/api/data/v9.2/`, тут можна пропустити. Токен теж не потрібен: у справжньому світі кожен запит несе `Authorization: Bearer …`.

| Частина | Що робить |
| --- | --- |
| `accounts` | **назва набору сутностей**: множина (`opportunities`, `incidents`) |
| `$select` | які стовпці: пишіть завжди |
| `$filter` | які рядки |
| `$orderby` | у якому порядку (`asc`, `desc`) |
| `$top` | скільки |
| `$expand` | пов'язані записи |
| `$count=true` | додає загальну кількість |
| `$apply` | групує й підсумовує |

## Фільтри

```
$filter=contains(name,'ski') and revenue gt 100000
$filter=_parentcustomerid_value eq acc00000-0000-4000-8000-000000000001
$filter=primarycontactid/fullname eq 'Olena Koval'
$filter=opportunity_parent_account/any(o:o/estimatedvalue gt 50000)
```

- Текст — в **одинарних лапках**; id, числа та `null` — без лапок.
- Вибір порівнюють за **числом**.
- Lookup читають як `_name_value`.
- `any` заглядає в дочірні записи: *акаунти, що мають угоду понад 50 000*.

## Пов'язані записи

```
GET accounts(<id>)?$select=name&$expand=primarycontactid($select=fullname),contact_customer_accounts($select=fullname;$filter=statecode eq 0)
```

`primarycontactid` — це lookup (один запис або null); `contact_customer_accounts` — зв'язок (список). У дужках параметри відділяють **крапкою з комою**.

## Відповідь

| Статус | Означає |
| --- | --- |
| 200 | ось ваші дані |
| 400 | запит хибний: читайте повідомлення |
| 403 | у вас немає на це права |
| 404 | немає такої таблиці чи запису |

Попросіть і підписи:

```
GET accounts?$select=name,industrycode
Prefer: odata.include-annotations="*"
```

Кожен рядок починається з `@odata.etag` — версії запису. Вона скоро знадобиться.

## На співбесіді

- Навіщо `$select` і `$expand`, і чим поганий запит без `$select`?
- Як фільтрувати за lookup? За вибором?
- Що каже 403 порівняно з 404?
