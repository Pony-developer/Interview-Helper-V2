Повідомлення про помилки в Dataverse довгі, негарні й дуже точні. Читайте уважно — і більшість тікетів розв'яжуться самі.

## Частини

```
HTTP/1.1 403 Forbidden
{
  "error": {
    "code": "0x80040220",
    "message": "SecLib::AccessCheckEx failed. Roman Petrenko does not have WriteAccess to the account \"Fabrikam\"."
  }
}
```

1. **Статус** називає родину: 400 — ваш запит, 401 — хто ви, 403 — що вам можна, 404 — чого немає, 412 — умова, 429 — забагато запитів, 5xx — сервер.
2. **Код** (`0x80040220`) можна шукати: той самий код означає ту саму проблему будь-де.
3. **Повідомлення** називає таблицю, запис, стовпець, користувача чи привілей. Читайте кожне слово.

## Хто його написав?

| Повідомлення — це | Написав |
| --- | --- |
| звичайне речення про ваш бізнес | плагін (`InvalidPluginExecutionException`) або бізнес-правило |
| *Unexpected exception from plug-in* | плагін із багом |
| технічне, з назвами таблиць і привілеїв | платформа |
| про властивості, сегменти, типи | парсер Web API: ваш запит хибний |

Речення на кшталт *The credit limit can't be above 100 000* — не помилка платформи: шукайте його в плагінах і бізнес-правилах.

## Найчастіші, по одному рядку

| Повідомлення | Значення |
| --- | --- |
| *…is missing prvCreateAccount privilege* | жодна роль не дає цього привілею |
| *SecLib::AccessCheckEx failed* | привілей є, але не для цього запису |
| *The given key was not present in the dictionary* | плагін прочитав ненадісланий стовпець |
| *Incorrect attribute value type* | звичайне значення там, де треба OptionSetValue, Money чи EntityReference |
| *…infinite loop* | код, що знову й знову запускає сам себе |
| *…is not a valid status code for state code…* | statecode і statuscode не збігаються |
| *Resource not found for the segment* | хибна назва набору сутностей в URL |
| *Could not find a property named* | хибна назва стовпця або lookup без `_…_value` |
| *A binary operator with incompatible types* | текст порівнюють із числом, часто вибір |
| *CRM do not support direct update of Entity Reference properties* | використайте `@odata.bind` |

Два тести після цієї лекції показують повідомлення; кожне ви вже бачили в емуляторі.
