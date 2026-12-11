A page for managing clients, as in a CRM. No JavaScript; the content of the body:

- landmarks: a header with a search, a named navigation with the current page, `main`;
- `h1` `Clients`; a status line for messages (`role="status"`);
- a table with a name, a sorted column (`aria-sort`), checkboxes with names in every row (at least two) and one `Select all`;
- a button `New client` opens a modal `dialog` named by its heading; in it, a form with required `name` and `email`, and a button that closes the window;
- a menu of actions as a popover with at least two buttons: `Export` and `Delete`.
