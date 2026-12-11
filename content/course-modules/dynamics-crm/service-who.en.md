When the customer of a case is a **contact**, the agent wants to know where that person works. `Contoso.Case.onCustomer` runs on load and when the customer changes:

- a contact with a company → INFO `<name> works at <company>`;
- a contact without a company → WARNING `<name> has no company`;
- an account, or nobody → no message.

The company's name comes with the formatted value of `_parentcustomerid_value`.
