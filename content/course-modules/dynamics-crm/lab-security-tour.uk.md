Хто що може бачити? Читати про це нудно, а тут можна *стати* іншою людиною.

## Компанія

```
Assay CRM                Nina Savchuk, System Administrator
├── Sales                Viktor Hrytsenko, Sales Manager
│   ├── Sales Kyiv       Roman Petrenko, Salesperson
│   └── Sales Lviv       Kateryna Moroz, Salesperson
└── Service              Yulia Danylenko, Customer Service Representative
```

Перемикайтеся вгорі праворуч або введіть `runas "Roman Petrenko"`. Roman бачить два акаунти, Viktor — усі. Ніхто нічого не фільтрує вручну: це роблять **ролі безпеки**.

## Роль — це таблиця

Для кожної таблиці й кожного привілею роль каже, **як далеко** він сягає:

| Глибина тут | У Dataverse | Сягає |
| --- | --- | --- |
| `none` | None | нічого |
| `user` | User (Basic) | записів, якими володієте ви або ваша команда |
| `bu` | Business Unit (Local) | усього у вашому підрозділі |
| `deep` | Parent: Child Business Units | вашого підрозділу й нижчих |
| `org` | Organization (Global) | усього |

Привілеї: `create`, `read`, `write`, `delete`, `append`, `appendto`, `assign` і `share`.

До якого підрозділу належить запис? До підрозділу його **власника**. Коли запис призначають іншому, він переїжджає.

## Питаємо та змінюємо

```
access "Roman Petrenko" account Fabrikam       що він може робити із цим записом?
roles                                          хто яку роль має?
role set Salesperson account read deep         змінити роль
role add "Auditor"                             нова порожня роль
role assign "Auditor" "Yulia Danylenko"
```

Змінювати ролі може лише адміністратор, тож повертайтеся через `runas "Nina Savchuk"`.

## Три правила, про які забувають

1. **Ролі додаються.** Дві ролі дають найширшу глибину кожного привілею. Жодна роль не може забрати те, що дала інша.
2. **Дві різні помилки.** *…is missing prvReadAccount privilege*: роль не має нічого для цієї таблиці. *SecLib::AccessCheckEx failed*: привілей є, але цей запис поза досяжністю.
3. **Нова таблиця закрита.** Доки роль про неї нічого не каже, її бачать лише адміністратори.

## Append і Append To

Щоб зв'язати записи, треба два привілеї. Коли Roman встановлює клієнта у зверненні, йому потрібен **Append** на *case* (приєднати це до чогось) та **Append To** на *account* (до цього можна щось приєднати). Це звична відповідь на «Create є, а створити не може».

## На співбесіді

- Назвіть п'ять глибин.
- Дві ролі, User і Organization: яка перемагає?
- Чим Append відрізняється від Append To? Наведіть приклад.
