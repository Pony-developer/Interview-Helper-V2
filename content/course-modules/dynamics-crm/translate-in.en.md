Translate into OData with the query function `In`, selecting `fullname` and sorting by it:

```xml
<fetch>
  <entity name="lead">
    <attribute name="fullname" />
    <filter>
      <condition attribute="leadsourcecode" operator="in">
        <value>3</value>
        <value>7</value>
        <value>9</value>
      </condition>
    </filter>
    <order attribute="fullname" />
  </entity>
</fetch>
```

Then think of the other two ways to write it in OData: `or`, and in SQL `IN`.
