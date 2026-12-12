Error messages in Dataverse are long, ugly and very precise. Read them closely, and most tickets solve themselves.

## The parts

```
HTTP/1.1 403 Forbidden
{
  "error": {
    "code": "0x80040220",
    "message": "SecLib::AccessCheckEx failed. Roman Petrenko does not have WriteAccess to the account \"Fabrikam\"."
  }
}
```

1. **The status** tells you the family: 400 your request, 401 who you are, 403 what you may do, 404 what doesn't exist, 412 a condition, 429 too many requests, 5xx the server.
2. **The code** (`0x80040220`) is searchable: the same code means the same problem anywhere.
3. **The message** names the table, the record, the column, the user or the privilege. Read every word.

## Who wrote it?

| The message is | Written by |
| --- | --- |
| a plain sentence about your business | a plug-in (`InvalidPluginExecutionException`) or a business rule |
| *Unexpected exception from plug-in* | a plug-in with a bug |
| technical, naming tables and privileges | the platform |
| about properties, segments, types | the Web API's parser: your request is malformed |

A sentence like *The credit limit can't be above 100 000* is no error of the platform: search the plug-ins and business rules for it.

## The most common, in one line each

| Message | Meaning |
| --- | --- |
| *…is missing prvCreateAccount privilege* | no role gives this privilege at all |
| *SecLib::AccessCheckEx failed* | the privilege exists, but not for this record |
| *The given key was not present in the dictionary* | a plug-in read an unsent column |
| *Incorrect attribute value type* | a plain value where OptionSetValue, Money or EntityReference is needed |
| *…infinite loop* | code that keeps triggering itself |
| *…is not a valid status code for state code…* | statecode and statuscode don't match |
| *Resource not found for the segment* | wrong entity set name in the URL |
| *Could not find a property named* | wrong column name, or a lookup without `_…_value` |
| *A binary operator with incompatible types* | text compared with a number, often a choice |
| *CRM do not support direct update of Entity Reference properties* | use `@odata.bind` |

The two quizzes after this lecture show you messages; each is one you've already met in the emulator.
