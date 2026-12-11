Opportunities get saved without a real value. Write `Contoso.Opportunity.onSave`:

- if **Est. Revenue** (`estimatedvalue`) is empty or not above zero, **stop the save** and put a notification on the field;
- otherwise remove the notification, so the save goes through.

A field notification blocks saving until it's cleared, so the second part matters.
