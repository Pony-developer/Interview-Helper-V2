In the earlier drills you translated FetchXML into SQL. Now you run it. In a practice, write the query in the editor and press **Run the query**; anywhere else, type `FETCH` and the query in the console.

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

The result is a table, formatted as a user would see it: *$50,000.00*, *Customer*, *Olena Koval*. Inside the query you still use raw values: numbers for choices, ids for lookups.

## Operators worth knowing

| Operator | Means |
| --- | --- |
| `eq`, `ne`, `gt`, `ge`, `lt`, `le` | the usual comparisons |
| `in` (with `<value>` elements) | one of several values |
| `like` with `%` | a part of the text |
| `null`, `not-null` | empty, not empty |
| `between` | two `<value>` elements |
| `eq-userid` | me: the user who runs the query |
| `today`, `this-month`, `last-x-days`, `next-x-months` | dates relative to now |

`in` takes its values as child elements:

```xml
<condition attribute="address1_city" operator="in">
  <value>Kyiv</value>
  <value>Lviv</value>
</condition>
```

The relative dates are FetchXML's strong point: a saved view with `this-month` is right every month. The Web API has them too, as functions such as `Microsoft.Dynamics.CRM.ThisMonth`.

## AND and OR

A `<filter>` joins its conditions with AND, unless it says `type="or"`. Filters can be nested, which is how you write brackets: *open AND (hot OR big)*.

```xml
<filter type="and">
  <condition attribute="statecode" operator="eq" value="0" />
  <filter type="or">
    <condition attribute="opportunityratingcode" operator="eq" value="1" />
    <condition attribute="estimatedvalue" operator="gt" value="50000" />
  </filter>
</filter>
```

## Reading errors

Break a query on purpose: errors are part of the job.

| Message | Meaning |
| --- | --- |
| *'account' entity doesn't contain attribute with Name = 'city'* | it's `address1_city`: check the **Columns** tab |
| *…convert input value 'Active' to attribute 'account.statecode'* | a choice needs its number |
| *The entity with a name = 'accounts' was not found* | FetchXML uses the singular logical name |
| *Invalid XML…* | a quote or a closing tag is missing |

## Who runs it matters

A query returns only what **the current user** may read. Run a query as Nina, switch to Roman at the top right, and run it again: fewer rows, and no error. Keep it in mind when a user says "the report is missing records".
