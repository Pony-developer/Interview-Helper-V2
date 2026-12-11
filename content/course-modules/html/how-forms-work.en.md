```html
<form action="/search" method="get">
  <label>
    What are you looking for?
    <input name="q">
  </label>
  <button>Search</button>
</form>
```

You type `tent` and press Enter. The browser opens `/search?q=tent`. No JavaScript at all.

## Three key attributes

- `action`: where to send. Without it, to the current page.
- `method`: how.
- `name` of a field: the name of the value. **A field without `name` isn't sent.**

| | `method="get"` | `method="post"` |
| --- | --- | --- |
| Where the data are | in the address | in the body of the request |
| Can be bookmarked, shared | yes | no |
| For | search, filters: **reading** | registration, orders: **changes** |
| Passwords | never | yes |

## What gets sent

`name=value` pairs, in the order of the code. **Not** sent:

- fields without `name`;
- `disabled` fields (and `readonly` ones are sent);
- checkboxes and radios that aren't checked;
- buttons, except the pressed one.

## Files

A form with a file needs `method="post" enctype="multipart/form-data"`. Otherwise only the file's name will arrive.

## Buttons

| | What it does |
| --- | --- |
| `<button>` or `type="submit"` | sends the form |
| `type="button"` | nothing; waits for a script |
| `type="reset"` | clears the fields; almost always a bad idea |

Inside a form a button without `type` **sends it**. That's why a "Show password" button suddenly reloads the page: write `type="button"`.
