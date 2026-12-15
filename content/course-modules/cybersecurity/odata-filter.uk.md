Сторінка пошуку у веб-ресурсі дає користувачеві вибрати умови й будує з них `$filter` запиту до Web API Dataverse. Початковий код склеює текст і відкритий до ін'єкцій. Напишіть безпечну `buildFilter(criteria)`.

Кожна умова — `{ field, op, value }`. Умови з'єднуються через ` and `.

- **Поля** беруться зі списку дозволеного з типом: `name` — текст, `statecode` і `revenue` — числа, `_parentaccountid_value` — GUID. Будь-яке інше поле: киньте `Error("unknown field <field>")`. Використовуйте `Object.hasOwn`, щоб `toString` чи `__proto__` не були «відомими».
- **Оператори порівняння** `eq`, `ne`, `gt`, `ge`, `lt`, `le` дають `field op value`.
- **Текстові функції** `contains`, `startswith`, `endswith` дають `op(field,value)` і працюють лише з текстовими полями; інакше киньте `Error("<op> works only on text")`.
- Будь-який інший оператор: `Error("unknown operator <op>")`. Спершу перевіряйте поле, потім оператор.
- **Значення**:
  - текст має бути рядком; запишіть його в одинарних лапках, подвоївши кожну `'` усередині; інакше `Error("<field> needs text")`;
  - число має бути скінченним `number` (не рядком), записаним як є; інакше `Error("<field> needs a number")`;
  - GUID має бути рядком за шаблоном `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` (шістнадцяткові цифри в будь-якому регістрі), записаним без лапок малими літерами; інакше `Error("<field> needs a GUID")`.

## Очікуваний вивід

```text
OK: name eq 'O''Brien & Sons'
OK: startswith(name,'Contoso') and statecode eq 0
OK: name eq 'x'' or name ne ''y'
Rejected: revenue needs a number
OK: _parentaccountid_value eq 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6
Rejected: _parentaccountid_value needs a GUID
OK: revenue ge 1000000 and contains(name,'100%')
Rejected: unknown field password
Rejected: contains works only on text
Rejected: unknown operator eq or 1 eq 1
```
