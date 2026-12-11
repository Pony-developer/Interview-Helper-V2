Завантажте цю таблицю. `accountnumber` акаунта та `emailaddress1` контакту — альтернативні ключі.

| Номер | Акаунт | Місто | Батьківський акаунт | Основний контакт |
| --- | --- | --- | --- | --- |
| ACC-200 | Relecloud | Dnipro | | |
| ACC-201 | Relecloud West | Lviv | ACC-200 | iryna@relecloud.example |

| Пошта | Контакт | Компанія | Посада |
| --- | --- | --- | --- |
| iryna@relecloud.example | Iryna Savka | ACC-201 | |
| olena@contoso.example | *(вже є в CRM)* | | Commercial Director |

Скрипт має бути безпечно запускати **двічі**: усюди `PATCH` за ключем, без `POST` та id. Подумайте про порядок, бо акаунт і його основний контакт посилаються один на одного.
