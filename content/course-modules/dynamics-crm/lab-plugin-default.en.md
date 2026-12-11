**PreferEmail** runs before a contact is created. If nobody chose a preferred method of contact (`preferredcontactmethodcode`), set it to **Email** (2). If somebody did choose, leave it.

In PreOperation whatever you write into the **Target** gets saved together with the record, so you need no `service.Update`. And the column is a choice: what type does it want?
