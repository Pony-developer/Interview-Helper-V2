Counting and summing belong to the server: don't download ten thousand rows to add them up in JavaScript.

```xml
<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="ownerid" groupby="true" alias="owner" />
    <attribute name="estimatedvalue" aggregate="sum" alias="total" />
    <order alias="total" descending="true" />
  </entity>
</fetch>
```

In SQL: `SELECT ownerid, SUM(estimatedvalue) FROM opportunity GROUP BY ownerid ORDER BY 2 DESC`.

## The rules

1. `aggregate="true"` on `<fetch>`.
2. **Every** attribute has either `aggregate` or `groupby="true"`.
3. Every attribute has an **alias**: the result isn't a column any more.
4. `<order>` sorts by **alias**.

| Function | Gives |
| --- | --- |
| `count` | rows, whatever is in them |
| `countcolumn` | rows where the column isn't empty |
| `sum`, `avg`, `min`, `max` | the usual, skipping empty values |

## count and countcolumn

They differ exactly where it hurts. *How many contacts has each account?* An outer join keeps Adventure Works, with an empty contact: it is **one row**. So `count` says 1, and `countcolumn` on `contactid` says 0. The second one is the truth.

## Grouping by date

`dategrouping="month"` (also `day`, `quarter`, `year`) groups by a part of a date:

```xml
<attribute name="createdon" groupby="true" dategrouping="month" alias="month" />
```

Add a group by `year` as well, or January of every year ends up together.

## Limits

A real environment refuses to aggregate more than **50 000 records** (*AggregateQueryRecordLimit exceeded*). The usual ways out: filter by date, ask in portions, or keep a **rollup column** that the platform calculates on a schedule.

## In an interview

- Write *the number of contacts per account, including zero*.
- Explain `count` versus `countcolumn`.
- Name the 50 000 limit and one way around it.
