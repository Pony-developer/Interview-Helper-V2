The last project: put a support assistant into production. The model here is a function, and everything around it is yours: versions, a cache, a budget, protection from failures, a log and a decision about the release.

`Service(models, clock, settings)`; `models` is a dictionary of functions: `"old"`, `"new"`, `"spare"`. A function receives a question and returns `(text, price)` or raises an exception. `clock()` returns seconds.

`service.ask(user, question)` returns `Reply(id, text, source, version, price)`. The `id` is the number of the request, from 1. The steps:

1. `service.on` is `False`: `source="off"`, the text is `SORRY`.
2. The version: `bucket(user) < service.share` gives `"new"`, otherwise `"old"` (`bucket` is ready).
3. The question is masked with the function `mask` (ready). Everything further works with the masked text.
4. **The cache**: only for the questions for which `public(question)` is `True` (ready). The key is the version and the question in lower case. A saved answer no older than `settings.ttl` seconds: `source="cache"`, price 0.
5. **The client's budget**: if they've already spent `settings.daily` or more today (a day is `int(clock() // 86400)`): `source="limit"`, `SORRY`.
6. **The model** of this version. Each has its own breaker: after `settings.failures` failures in a row it isn't called for `settings.pause` seconds, and then it's tried again (one more failure, and it isn't called for the same time once more). If it has failed or isn't being called, `spare` is asked (also with a breaker). `source` is `"model"` or `"spare"`. If both fail: `source="failed"`, `SORRY`.
7. **The check**: `safe(text)` (ready) returned `False`: `source="person"`, the text is `HANDOVER`; the price has been paid nevertheless. Only a checked answer of the main model gets into the cache.

For the steps without a model the price is 0. In the case of `"off"` the version is `None`.

`service.log` is a list of dictionaries: `id`, `user` (`alias(user)`, ready), `version`, `source`, `price`, `seconds` (how long the answer took), `good` (`None` until there's feedback). There are no texts in the log.

`service.feedback(id, good)` records the feedback in the log.

`service.report()`: a dictionary by version (`"new"`, `"old"`, those which are in the log): `requests`, `bad` (the share where `source` is `failed` or `person`, or `good is False`; 2 decimal places), `spare` (the share of answers from the spare model, 2), `price` (the average, 3), `p95` of the time (an element with the number `ceil(0.95 * n) - 1`, 1).

`service.decide()` is called from time to time and changes `service.share`. It takes the log since the previous **change** of the share:

- the share is 0 or 100: `"nothing to decide"`;
- either of the versions has fewer than `settings.need` requests: `"wait"`;
- `bad` **or** `spare` for the new one is greater than for the old one by more than 0.05 (a spare model hides failures from clients, but not from you), or the price is more than 1.5 times greater: the share is 0, `"rollback"`;
- otherwise the next stage from `STAGES`: `"25%"`.

Compare unrounded numbers. Write the project in parts: launch the checks after each step, and look at which lines have changed.

## Expected output

```text
--- one request after another
Reply(id=1, text='old: 40 minutes', source='model', version='old', price=1.0)
Reply(id=2, text='old: 40 minutes', source='model', version='old', price=1.0)
Reply(id=3, text='old: 40 minutes', source='cache', version='old', price=0) | calls: 2
the cache is old: model
Reply(id=5, text="I'm passing this on to an operator.", source='person', version='old', price=1.0)
Reply(id=6, text="The assistant isn't available. Call us or write.", source='off', version=None, price=0)
the model saw: ["Where's my order? My number is [phone]"] | a line of the log: [{'id': 1, 'user': '5ed4b3be', 'version': 'old', 'source': 'model', 'price': 1.0, 'seconds': 2.0, 'good': None}]
no texts and names: True
--- the budget
['model', 'model', 'model', 'limit', 'limit'] model
the next day: model
--- failures
['model', 'spare', 'spare', 'failed', 'spare', 'spare', 'spare', 'spare', 'spare', 'model', 'model', 'model'] | calls: 9 8
{'old': {'requests': 12, 'bad': 0.08, 'spare': 0.58, 'price': 1.5, 'p95': 3.0}}
--- a good version
['wait', 'wait', 'wait', '25%', '50%', '100%', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 100
{'new': {'requests': 2747, 'bad': 0.1, 'spare': 0.0, 'price': 1.2, 'p95': 1.5}, 'old': {'requests': 2053, 'bad': 0.11, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
--- a dear version
['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0
{'new': {'requests': 79, 'bad': 0.06, 'spare': 0.0, 'price': 2.0, 'p95': 2.0}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
--- a version that's often wrong
['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0
{'new': {'requests': 79, 'bad': 0.28, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
--- a version that falls
['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0
{'new': {'requests': 79, 'bad': 0.06, 'spare': 1.0, 'price': 1.4, 'p95': 2.5}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
```
