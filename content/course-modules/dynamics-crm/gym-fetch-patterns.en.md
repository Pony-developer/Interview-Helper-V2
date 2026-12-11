Most reports are variations of eight patterns. Learn to recognise them, and a blank editor stops being scary.

| The question sounds like | Pattern |
| --- | --- |
| *customers between 40 and 150 employees* | a range: `between`, or `ge` and `le` |
| *the second page* | `count` + `page` + `<order>` |
| *which accounts have…* (each once) | a join with `distinct="true"` |
| *the contact of the account of the deal* | a link-entity inside a link-entity |
| *colleagues of…*, *siblings of…* | a self-join |
| *accounts without…* | an anti-join: outer + null |
| *how many, how much, per…* | `aggregate` + `groupby` |
| *per month* | `dategrouping` |

## Nesting

Read a chain of tables from the main one outwards; every step is a link-entity inside the previous one:

```xml
<entity name="opportunity">
  <link-entity name="account" from="accountid" to="parentaccountid" alias="a">
    <link-entity name="contact" from="contactid" to="primarycontactid" alias="c">
```

The `to` of each step belongs to the table right around it.

## The self-join

*Other contacts of Olena's company*: join contact with contact through the company, find Olena on the second one, and leave her out on the first:

```xml
<entity name="contact">
  <filter><condition attribute="fullname" operator="ne" value="Olena Koval" /></filter>
  <link-entity name="contact" from="parentcustomerid" to="parentcustomerid" alias="olena">
    <filter><condition attribute="fullname" operator="eq" value="Olena Koval" /></filter>
  </link-entity>
</entity>
```

## The trap of *without*

*Accounts without an open deal* isn't *accounts with a deal that isn't open*. An account with one open and one won deal has both kinds. So the condition **open** goes inside the outer join, and the main filter keeps the rows where nothing was found.

Say it in words first: *join only the open ones; keep the accounts where that found nothing.*

## Paging

Results come in pages. `count` is the size of a page, `page` its number. Without an `<order>` the database may return rows in any sequence, so a record may turn up twice or never. `top` and `page` exclude each other. For big tables a real query also sends back the *paging cookie* of the previous page.

## Four steps to any query

1. **What is one row?** A deal, an account, an owner? That's the main entity, or the group.
2. **Which columns**, and on which tables are they? That gives the joins.
3. **Which rows?** Filters, each in its right place.
4. **In which order**, and how many?
