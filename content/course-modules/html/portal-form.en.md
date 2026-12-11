A form for a new case on a Power Pages site, with Bootstrap classes:

- the name is filled in with `{{ user.fullname | escape }}` and can't be edited, but is sent;
- `Topic`: a list of `Billing` and `Support`, required, with an empty first option;
- `Description`: a large field, required, up to 2000 characters;
- file attachments: several;
- the button `Submit` with the classes `btn btn-primary`.

The names: `customer`, `topic`, `description`, `files`. Each field has a label; POST to `/new-case`.
