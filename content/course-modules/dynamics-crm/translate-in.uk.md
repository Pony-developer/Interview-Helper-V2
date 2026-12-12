Перекладіть в OData з функцією запиту `In`, вибравши `fullname` і відсортувавши за ним:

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

Потім подумайте про два інші способи: `or` в OData та `IN` в SQL.
