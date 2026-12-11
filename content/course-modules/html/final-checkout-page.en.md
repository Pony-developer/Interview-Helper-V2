A page of checkout, the content of `main`:

- `h1` and the steps of the order as an ordered list (the current one is `step`);
- a form to `/pay`, POST, with three groups (`Contacts`, `Delivery`, `Payment`);
- contacts: email and phone with autofill, required;
- delivery: radios `how` (`courier` chosen, `post`), the city: a list with an empty first option, required;
- payment: the card (16 digits), the term (`MM/YY`), the CVC with a hint connected to it;
- the order: a table with a name and a total in `tfoot`;
- an error summary that will be announced at once (`role="alert"`, empty for now).
