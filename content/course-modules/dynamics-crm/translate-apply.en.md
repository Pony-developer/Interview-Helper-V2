Translate into one OData request with `$apply`. The result: the city and the number of contacts, in this order.

```xml
<fetch aggregate="true">
  <entity name="contact">
    <attribute name="address1_city" groupby="true" alias="city" />
    <attribute name="contactid" aggregate="count" alias="contacts" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
  </entity>
</fetch>
```

`$apply` can begin with `filter(…)/`.
