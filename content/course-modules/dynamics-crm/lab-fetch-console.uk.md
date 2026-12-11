У попередніх вправах ви перекладали FetchXML на SQL. Тепер ви його виконаєте. У практиці напишіть запит у редакторі й натисніть **Виконати запит**; деінде введіть у консолі `FETCH` і сам запит.

```xml
<fetch>
  <entity name="account">
    <attribute name="name" />
    <attribute name="address1_city" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order attribute="name" />
  </entity>
</fetch>
```

Результат — таблиця, відформатована так, як її бачить користувач: *$50,000.00*, *Customer*, *Olena Koval*. У самому запиті значення «сирі»: числа для виборів, id для lookup-полів.

## Корисні оператори

| Оператор | Значення |
| --- | --- |
| `eq`, `ne`, `gt`, `ge`, `lt`, `le` | звичайні порівняння |
| `in` (з елементами `<value>`) | одне з кількох значень |
| `like` з `%` | частина тексту |
| `null`, `not-null` | порожнє, непорожнє |
| `between` | два елементи `<value>` |
| `eq-userid` | я: користувач, що виконує запит |
| `today`, `this-month`, `last-x-days`, `next-x-months` | дати відносно сьогодні |

`in` приймає значення як дочірні елементи:

```xml
<condition attribute="address1_city" operator="in">
  <value>Kyiv</value>
  <value>Lviv</value>
</condition>
```

Відносні дати — сильна сторона FetchXML: збережене подання з `this-month` правильне щомісяця. У Web API вони теж є, як функції на кшталт `Microsoft.Dynamics.CRM.ThisMonth`.

## AND та OR

`<filter>` поєднує умови через AND, якщо не написано `type="or"`. Фільтри можна вкладати, і так записують дужки: *відкрита І (гаряча АБО велика)*.

```xml
<filter type="and">
  <condition attribute="statecode" operator="eq" value="0" />
  <filter type="or">
    <condition attribute="opportunityratingcode" operator="eq" value="1" />
    <condition attribute="estimatedvalue" operator="gt" value="50000" />
  </filter>
</filter>
```

## Читаємо помилки

Зламайте запит навмисно: помилки — частина роботи.

| Повідомлення | Значення |
| --- | --- |
| *'account' entity doesn't contain attribute with Name = 'city'* | це `address1_city`: дивіться вкладку **Стовпці** |
| *…convert input value 'Active' to attribute 'account.statecode'* | вибору потрібне число |
| *The entity with a name = 'accounts' was not found* | FetchXML використовує логічну назву в однині |
| *Invalid XML…* | бракує лапки або закривного тегу |

## Важливо, хто виконує

Запит повертає лише те, що може читати **поточний користувач**. Виконайте запит як Nina, перемкніться на Roman угорі праворуч і виконайте ще раз: рядків менше, а помилки немає. Згадайте про це, коли користувач скаже «у звіті бракує записів».
