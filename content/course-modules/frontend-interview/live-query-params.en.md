Filters of a table live in the URL, so a link can be shared and the Back button works. Write two generic functions; the type of every filter comes from its **default value**.

`parseFilters(query, defaults)`:

- numbers and booleans are converted from strings; only `true` and `false` are booleans;
- a missing or wrong value (`page=abc`) becomes the default;
- unknown parameters are ignored.

`toQuery(filters, defaults)`:

- values equal to the default are left out;
- the result starts with `?`, or is an empty string when nothing is left;
- special characters are encoded.

**What the interviewer looks at:** the URL is user input, so it can't be trusted, and `URLSearchParams` does the encoding for you.

Expected output:

```text
{ search: 'desk lamp', page: 3, inStock: true }
{ search: '', page: 1, inStock: false }
{ search: '', page: 1, inStock: false }
"?search=a%26b&page=2"
""
true
```
