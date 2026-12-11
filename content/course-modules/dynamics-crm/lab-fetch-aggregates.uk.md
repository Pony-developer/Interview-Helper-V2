Рахувати та додавати — справа сервера: не завантажуйте десять тисяч рядків, щоб скласти їх у JavaScript.

```xml
<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="ownerid" groupby="true" alias="owner" />
    <attribute name="estimatedvalue" aggregate="sum" alias="total" />
    <order alias="total" descending="true" />
  </entity>
</fetch>
```

Мовою SQL: `SELECT ownerid, SUM(estimatedvalue) FROM opportunity GROUP BY ownerid ORDER BY 2 DESC`.

## Правила

1. `aggregate="true"` у `<fetch>`.
2. **Кожен** атрибут має або `aggregate`, або `groupby="true"`.
3. Кожен атрибут має **псевдонім** (alias): результат уже не стовпець.
4. `<order>` сортує за **псевдонімом**.

| Функція | Що дає |
| --- | --- |
| `count` | кількість рядків, хоч би що в них було |
| `countcolumn` | кількість рядків, де стовпець не порожній |
| `sum`, `avg`, `min`, `max` | як завжди, пропускаючи порожні |

## count і countcolumn

Вони різняться саме там, де болить. *Скільки контактів у кожного акаунта?* Outer join лишає Adventure Works з порожнім контактом: це **один рядок**. Тож `count` каже 1, а `countcolumn` за `contactid` — 0. Правда — друге.

## Групування за датою

`dategrouping="month"` (також `day`, `quarter`, `year`) групує за частиною дати:

```xml
<attribute name="createdon" groupby="true" dategrouping="month" alias="month" />
```

Додайте ще групування за `year`, інакше січні всіх років опиняться разом.

## Обмеження

Справжнє середовище відмовляється агрегувати понад **50 000 записів** (*AggregateQueryRecordLimit exceeded*). Звичні виходи: фільтрувати за датою, запитувати частинами або тримати **rollup-стовпець**, який платформа рахує за розкладом.

## На співбесіді

- Напишіть *кількість контактів кожного акаунта, з нулями*.
- Поясніть `count` проти `countcolumn`.
- Назвіть ліміт 50 000 та один спосіб його обійти.
