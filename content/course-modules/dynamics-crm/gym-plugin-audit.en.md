Every change of a credit limit needs a trace. **LimitHistory** runs after `creditlimit` of an account has been updated. It has a pre-image (`creditlimit`) and a post-image (`name`, `creditlimit`).

Create a task with a subject such as `Contoso: 50000 -> 70000`. An empty limit counts as 0. If the limit hasn't really changed, create nothing.
