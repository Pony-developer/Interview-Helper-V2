У плагіні на Update **Target** містить стовпці, які надіслав клієнт, а форма часто надсилає значення, що насправді не змінилися. Напишіть `ChangeDetector`, який порівнює Target із **PreImage** (знімком запису до збереження, Memento) і будує запис таким, яким він буде після збереження.

Програма має заміну типів SDK: `Entity` з `Attributes`, `Contains` і `GetAttributeValue<T>` та типи значень `Money`, `OptionSetValue` і `EntityReference`, які, як і в справжньому SDK, перевизначають `Equals`, щоб порівнювати значення. Не змінюйте їх і `Main`.

1. **`RealChanges(target, preImage)`** повертає імена атрибутів Target, значення яких відрізняється від pre-image, **за абеткою** (`StringComparer.Ordinal`). Правила:
   - атрибут, якого немає в pre-image, вважається `null` (pre-image не містить порожніх стовпців);
   - порожній рядок вважається `null` (Dataverse зберігає `""` як null);
   - порівнюйте значення через `object.Equals(a, b)`.
2. **`Merge(preImage, target)`** повертає **новий** `Entity` з усіма атрибутами pre-image і значеннями Target поверх, включно з `null` у Target. Він не має змінювати `preImage`.

Далі `Main` застосовує правило, якому потрібен увесь запис: підвищений кредитний ліміт понад 6 000 потребує погодження, якщо клієнт не Gold.

Очікуваний вивід:

```text
The form saved without edits:
  changed: nothing
  needs approval: no
Credit limit raised:
  changed: creditlimit
  needs approval: yes
An empty description sent:
  changed: nothing
  needs approval: no
A description written:
  changed: description
  needs approval: no
New contact, Gold customer:
  changed: customertypecode, primarycontactid
  needs approval: no
Employees cleared, limit raised:
  changed: creditlimit, numberofemployees
  needs approval: yes
Pre-image untouched: yes, credit limit 5000
```

Пастка: `Attributes` зберігає значення типу `object`, а `==` для двох `object` порівнює **посилання**. Два запаковані `50` або два `new Money(5000m)` — різні об'єкти, тож `==` повідомить, що змінився кожен стовпець. `object.Equals` викликає власний `Equals` типу, який порівнює значення.

«Credit limit raised» показує, навіщо потрібен `Merge`: у Target немає `customertypecode`, тож правило може дізнатися, що це не клієнт Gold, лише заглянувши в pre-image.

Підказка: пройдіть циклом по `target.Attributes`, старе значення беріть через `preImage.Attributes.TryGetValue(name, out before)` (воно залишає `before` рівним null, коли імені немає), а `""` перетворюйте на `null` маленькою допоміжною функцією перед порівнянням.
