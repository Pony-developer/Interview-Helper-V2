The form looks fine, but a screen reader says "edit, edit, checkbox, edit". Give every field a name:

- the first one: a `<label>` connected through `for`;
- the second one: instead of the placeholder, a label `Phone`; leave an example of a number in the placeholder;
- the checkbox: so that a click on the text also works;
- the search field has no room for a label: an invisible name `Search`.
