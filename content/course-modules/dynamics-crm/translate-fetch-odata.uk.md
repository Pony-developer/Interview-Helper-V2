Напишіть один запит OData, що повертає те саме, що й цей FetchXML, у тому ж порядку:

```xml
<fetch>
  <entity name="account">
    <attribute name="name" />
    <attribute name="address1_city" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition attribute="address1_city" operator="in">
        <value>Kyiv</value>
        <value>Odesa</value>
      </condition>
    </filter>
    <order attribute="name" />
  </entity>
</fetch>
```

Виберіть `name` і `address1_city`, у цьому порядку.
