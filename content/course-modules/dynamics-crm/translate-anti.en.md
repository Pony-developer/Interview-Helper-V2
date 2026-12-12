Translate the anti-join into OData, selecting only `name`:

```xml
<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="opportunity" from="parentaccountid" to="accountid" link-type="outer" alias="o">
      <filter>
        <condition attribute="statecode" operator="eq" value="0" />
      </filter>
    </link-entity>
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition entityname="o" attribute="opportunityid" operator="null" />
    </filter>
  </entity>
</fetch>
```
