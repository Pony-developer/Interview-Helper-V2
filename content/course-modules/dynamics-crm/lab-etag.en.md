Two people edit Contoso at the same time. Right now the second silently overwrites the first.

1. Send the `GET` and find the **ETag** in the answer.
2. Add an `If-Match` header with that ETag to **both** `PATCH` requests, between the URL and the body.

The first change succeeds and gives the record a new version. The second one, with the old ETag, must fail with **412**.
