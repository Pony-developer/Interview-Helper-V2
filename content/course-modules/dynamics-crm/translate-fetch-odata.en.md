Write one OData request that returns what this FetchXML returns, in the same order:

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

Select `name` and `address1_city`, in this order.
