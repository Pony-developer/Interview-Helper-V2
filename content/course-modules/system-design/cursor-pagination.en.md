The feed API uses offset pagination, and users complain that after a new post arrives the next page repeats an item they've already seen. Rewrite `listPosts(posts, limit, cursor)` to use **keyset (cursor) pagination**.

- Posts are ordered newest first: by `createdAt` descending, then by `id` descending (the tiebreaker for equal timestamps).
- `cursor` is `null` for the first page. Otherwise it is the string `"<createdAt>:<id>"` of the last post of the previous page; the page starts with the first post that comes **after** it in that order.
- Return `{ items, next }`: at most `limit` posts, and `next` is the cursor of the last returned post, or `null` when there are no more posts after this page.

The program prints three pages; a new post is added between the first and second request. With a correct cursor, no post is repeated or skipped and the new post doesn't shift the pages.

## Expected output

```text
page 1: 107, 106, 105 next=1020:105
page 2: 104, 103, 102 next=1005:102
page 3: 101 next=null
```
