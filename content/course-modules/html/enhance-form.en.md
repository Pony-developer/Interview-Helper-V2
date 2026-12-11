A "like" button and the next page work only through JavaScript. Make them work without it:

- `Like` sends a POST to `/like` with `post=42`;
- `Next page` is a link to `?page=2`.

The script will find both by `data-action` (`like` on the **form**, `next` on the link) and make them smoother.
