Put several recipes together on the contact form.

**`onLoad`**: a *new* contact prefers **Email** (`preferredcontactmethodcode` 2). Don't change existing ones.

**`onCompany`** (OnChange of `parentcustomerid`): ask the server about the company, and then

- if the contact's **City** (`address1_city`) is empty, fill in the company's;
- if the company is on **credit hold**, show a WARNING that mentions it. The warning disappears when another company is chosen.
