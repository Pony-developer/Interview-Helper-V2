Between the model and the tools of a shop stands your code. Write a gateway that lets through what's allowed, asks about what's important and doesn't do the same thing twice.

`Gateway.call(name, args)` returns a pair: did it work, and the text for the model. Go in this order:

1. there's no such tool: `there's no tool drop_table`, status `unknown`;
2. the arguments contain `user`: `user isn't a parameter: the app knows who's asking`, status `refused`;
3. a tool with `writes=True` was already carried out with the same arguments (in any order of the keys): return the saved text, status `repeated`. This counts as success, and nobody is asked again;
4. for a tool with `writes=True`, ask `confirm(name, args)`. "No" is `the user declined; don't try again, ask what they want`, status `declined`;
5. call `tool.run(user=self.user, **args)`: the name comes from the session. An exception gives its text and the status `failed`. A failed action **isn't remembered**, so it can be repeated;
6. the result is turned into JSON (`ensure_ascii=False`). If it's longer than `limit`, keep the first `limit` characters and add ` [cut: 952 characters in all]`. The status is `ok`.

After each call `log` gets `(user, name, status)`: this is how one investigates later what the assistant was doing.

(In this practice all the errors of the tools are written for the model. In the previous one you saw what to do with the unexpected ones.)

## Expected output

```text
(True, '{"number": 1042, "item": "lamp", "price": 900}')
somebody else's: (False, 'you have no order 7')
the model names the user: (False, "user isn't a parameter: the app knows who's asking")
no such tool: (False, "there's no tool drop_table")
nobody was asked about reading: []
declined: (False, "the user declined; don't try again, ask what they want")
failed: (False, "the bank doesn't answer")
done: (True, '{"refunded": 900}')
again: (True, '{"refunded": 900}')
refunds: [('olha', 1042)] | questions to the user: 3
a long result: True 229 ' bulb. Screw in  [cut: 952 characters in all]'
('olha', 'get_order', 'ok')
('olha', 'get_order', 'failed')
('olha', 'get_order', 'refused')
('olha', 'drop_table', 'unknown')
('olha', 'refund', 'declined')
('olha', 'refund', 'failed')
('olha', 'refund', 'ok')
('olha', 'refund', 'repeated')
('olha', 'manual', 'ok')
another user: (False, 'you have no order 1042')
```
