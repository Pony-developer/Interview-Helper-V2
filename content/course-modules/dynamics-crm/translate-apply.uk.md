Перекладіть в один запит OData з `$apply`. Результат: місто та кількість контактів, у цьому порядку.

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

`$apply` може починатися з `filter(…)/`.
