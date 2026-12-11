The search page puts out the query from the address as it is, and it's an XSS hole. Fix it:

- escape the query in both places;
- it's a search: the right landmark, GET, a label `Search`, the type `search`;
- the heading must be `h1`.
