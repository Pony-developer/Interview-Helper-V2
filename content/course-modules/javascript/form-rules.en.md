Form logic is easiest to test when it's a pure function. Write `opportunityRules(values)`, which gets the values of a form and returns the **decisions**: `{ required: [...], disabled: [...], notifications: [...] }`. The handler would then only apply them.

- `estimatedvalue` above 100 000 makes `approvername` required;
- if `statuscode` is `"won"` or `"lost"`, the fields `estimatedvalue` and `closedate` are disabled;
- if `closedate` (an ISO string `YYYY-MM-DD`) is earlier than `today` and the status is `"open"`, add the notification `"The close date has passed"`;
- if the discount `discountpercentage` is above 30, add `"A discount over 30% needs a manager"`;
- the lists are sorted alphabetically.

Dates in ISO format may be compared as strings.

## Expected output

```text
{
  required: [ 'approvername' ],
  disabled: [],
  notifications: [ 'A discount over 30% needs a manager', 'The close date has passed' ]
}
{
  required: [],
  disabled: [ 'closedate', 'estimatedvalue' ],
  notifications: []
}
{ required: [], disabled: [], notifications: [] }
{
  required: [],
  disabled: [ 'closedate', 'estimatedvalue' ],
  notifications: [ 'A discount over 30% needs a manager' ]
}
```
