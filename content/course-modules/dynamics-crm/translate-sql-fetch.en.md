An analyst wrote this SQL against the TDS endpoint. Write FetchXML that returns the same rows in the same order:

```sql
SELECT a.name, COUNT(o.opportunityid) AS open_deals
FROM account a
LEFT JOIN opportunity o ON o.parentaccountid = a.accountid AND o.statecode = 0
WHERE a.statecode = 0
GROUP BY a.name
ORDER BY a.name
```

Note where `o.statecode = 0` stands, and which `COUNT` it is.
