Make the case form smart. The handlers are attached: `onLoad`, `onPriority` (OnChange of `prioritycode`) and `onSave`.

**Priority** (1 is High), right after the form opens and on every change:

- High → a WARNING that mentions `urgent`, the field **Is Escalated** (`escalated`) is visible, and **Follow Up By** (`followupby`) is required;
- anything else → no warning, *Is Escalated* is hidden, *Follow Up By* is optional.

**Save**: *Follow Up By* must not fall on a Saturday or a Sunday. Stop the save and put a notification on the field; for a working day remove it. An empty date is fine.

The value of a date column is a `Date`: use `getUTCDay()`, where 0 is Sunday and 6 Saturday.
