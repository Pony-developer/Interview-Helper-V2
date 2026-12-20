Build a **hybrid** feed service. `createFeedService(follows, celebrities)` gets who follows whom (`follows[user]` is the list of authors the user follows) and the set of celebrity authors. It returns `publish`, `feed` and `stats`.

- `publish(author, id, ts)`: store the post in the author's own list (newest first). If the author is **not** a celebrity, **push** it into the inbox of every user who follows the author (fan-out on write; count each insert as one fan-out write). Celebrity posts are not pushed.
- `feed(user, limit, before)`: merge the user's inbox with the posts of every **celebrity** the user follows (**pull** at read time; count one celebrity pull per celebrity per call). If `before` isn't `null`, keep only posts with `ts < before`. Sort newest first and take `limit` posts. Return `{ items, next }`: `items` are the post ids, `next` is the `ts` of the last returned post if the page is full (`limit` items), otherwise `null`.
- `stats()`: `fan-out writes: <n>, celebrity pulls: <n>`.

Posts are published in time order, so adding to the front of a list keeps it newest first.

## Expected output

```text
me, page 1: a3 b2 s2 a2 next=120
me, page 2: b1 s1 a1 next=null
kim: a3 s2 a2 p1 s1
lee: a3 a2 a1
fan-out writes: 11, celebrity pulls: 4
```
