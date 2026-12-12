Аналітик написав цей SQL для TDS-ендпоінту. Напишіть FetchXML, що повертає ті самі рядки в тому ж порядку:

```sql
SELECT a.name, COUNT(o.opportunityid) AS open_deals
FROM account a
LEFT JOIN opportunity o ON o.parentaccountid = a.accountid AND o.statecode = 0
WHERE a.statecode = 0
GROUP BY a.name
ORDER BY a.name
```

Зверніть увагу, де стоїть `o.statecode = 0` і який це `COUNT`.
