Data lives in several tables, and `<link-entity>` joins them.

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

The trick to remember: **`from` belongs to the table you are linking, `to` to the table you come from.** In SQL: `JOIN account a ON a.accountid = contact.parentcustomerid`.

| You have | You want | from | to |
| --- | --- | --- | --- |
| contact | its account (N:1) | `accountid` | `parentcustomerid` |
| account | its contacts (1:N) | `parentcustomerid` | `accountid` |

The **alias** names the linked table. Its columns arrive as `a.name`, and in a plug-in they're wrapped into `AliasedValue`.

## Inner or outer

The default is **inner**: rows without a match disappear. Run the query above: Petro Hnatiuk has no company, so he isn't there. With `link-type="outer"` he stays, with an empty account name.

Also note what an inner join from account to contacts does: Contoso has three contacts, so it appears **three times**.

## Where the filter stands

A filter **inside** the link-entity is a part of the join. For an inner join that makes no difference. For an **outer** join it does:

- inside: "join only the Lviv contacts"; accounts without such contacts stay, with empty cells;
- in the main entity, with `entityname="c"`: "keep only the rows whose contact is from Lviv"; the empty rows go, and the outer join has become an inner one by accident.

## Finding what is *missing*

*Accounts without contacts* is a classic interview question. Join with **outer**, then keep the rows where nothing was found:

```xml
<link-entity name="contact" from="parentcustomerid" to="accountid" link-type="outer" alias="c" />
<filter>
  <condition entityname="c" attribute="contactid" operator="null" />
</filter>
```

The condition is in the main entity on purpose: it has to look at the rows *after* the join. `contactid` is never empty in a real contact, so an empty one means "there was no contact". This pattern is called an **anti-join**. In SQL: `LEFT JOIN … WHERE c.contactid IS NULL`.

## In an interview

- Say which side `from` and `to` belong to.
- Explain why an account appears three times and what to do about it (`distinct`, or an aggregate).
- Write *accounts without contacts*.
