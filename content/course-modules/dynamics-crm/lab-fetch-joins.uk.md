Дані лежать у кількох таблицях, і з'єднує їх `<link-entity>`.

```xml
<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <link-entity name="account" from="accountid" to="parentcustomerid" alias="a">
      <attribute name="name" />
    </link-entity>
  </entity>
</fetch>
```

Що варто запам'ятати: **`from` належить таблиці, яку ви приєднуєте, `to` — таблиці, від якої йдете.** Мовою SQL: `JOIN account a ON a.accountid = contact.parentcustomerid`.

| Маєте | Потрібно | from | to |
| --- | --- | --- | --- |
| contact | його акаунт (N:1) | `accountid` | `parentcustomerid` |
| account | його контакти (1:N) | `parentcustomerid` | `accountid` |

**Псевдонім** (alias) називає приєднану таблицю. Її стовпці приходять як `a.name`, а в плагіні загорнуті в `AliasedValue`.

## Inner чи outer

За замовчуванням з'єднання **inner**: рядки без пари зникають. Виконайте запит вище: Petro Hnatiuk не має компанії, тож його немає. З `link-type="outer"` він лишиться з порожньою назвою акаунта.

Зверніть увагу, що робить inner join від акаунта до контактів: у Contoso три контакти, тож вона з'явиться **тричі**.

## Де стоїть фільтр

Фільтр **усередині** link-entity — частина з'єднання. Для inner це байдуже. Для **outer** — ні:

- усередині: «приєднати лише контакти зі Львова»; акаунти без таких контактів лишаються з порожніми клітинками;
- в основній сутності, з `entityname="c"`: «лишити лише рядки, де контакт зі Львова»; порожні рядки зникають, і outer join випадково став inner.

## Шукаємо, чого *немає*

*Акаунти без контактів* — класичне питання на співбесіді. З'єднайте через **outer**, а потім лишіть рядки, де нічого не знайшлося:

```xml
<link-entity name="contact" from="parentcustomerid" to="accountid" link-type="outer" alias="c" />
<filter>
  <condition entityname="c" attribute="contactid" operator="null" />
</filter>
```

Умова навмисно стоїть в основній сутності: вона має дивитися на рядки *після* з'єднання. У справжнього контакту `contactid` ніколи не порожній, тож порожній означає «контакту не було». Це називається **anti-join**. Мовою SQL: `LEFT JOIN … WHERE c.contactid IS NULL`.

## На співбесіді

- Скажіть, до якої сторони належать `from` і `to`.
- Поясніть, чому акаунт з'явився тричі та що з цим робити (`distinct` або агрегат).
- Напишіть *акаунти без контактів*.
