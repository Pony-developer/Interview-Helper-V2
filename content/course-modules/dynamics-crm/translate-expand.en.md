Translate into one OData request, with `$expand`:

```xml
<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <link-entity name="account" from="accountid" to="parentaccountid" alias="a">
      <attribute name="name" />
      <attribute name="address1_city" />
    </link-entity>
  </entity>
</fetch>
```
