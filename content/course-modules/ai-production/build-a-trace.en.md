Write a small tracer: nested spans, prices, masking of personal data and a choice of which traces to keep.

`Span` has `name`, `start`, `end`, `attributes` (a dictionary), `children` (a list), `status` (`"ok"` or `"error: TimeoutError"`), and the method `set(**attributes)`, which adds attributes.

`Tracer(clock)`; `clock()` returns seconds. `tracer.roots` is a list of finished traces.

`tracer.span(name, **attributes)` is used in `with` and gives a `Span`. If another span is open at that moment, the new one becomes its child; otherwise it's a root and gets into `roots` **when it ends**. An exception inside writes the status and goes further. The end is recorded in any case.

All the attributes (both from `span` and from `set`) go through `clean(key, value)`:

- the keys from `SECRET` become `"***"`;
- in strings, e-mail addresses become `[email]` and telephone numbers `[phone]` (the patterns are ready);
- everything else is unchanged.

The names of attributes with a dot, such as `gen_ai.request.model`, are passed like this: `**{MODEL: "big"}`.

Functions for a finished span:

- `walk(span)`: all the spans of the tree, the parent before its children, in order;
- `own_time(span)`: its duration without the durations of its **direct** children;
- `cost(span)`: the price of all the spans of the tree that have a `MODEL`: `(input * price_in + output * price_out) / 1_000_000`. Absent tokens are 0;
- `bottleneck(span)`: the name of the span of the tree with the greatest `own_time` (if equal, the first one);
- `render(span)`: lines like `model 1.9 s`, two spaces of indentation for each level; an error adds ` ! error: TimeoutError`;
- `keep(span, identifier, share)`: `True` if there's an error anywhere in the tree, or the root lasts more than 5 seconds, or its attribute `feedback` is `"down"`, or `int(sha256(identifier).hexdigest(), 16) % 100 < share`.

## Expected output

```text
traces: 1
answer 4.1 s
  search 0.3 s
  model 0.9 s
  tool: order 1.3 s
    database 1.1 s
  model 1.5 s
{'question': 'My number is [phone], order 1042', 'answer': "We'll write to [email] or call [phone]"}
the key: ['***'] | found: [3]
own time: {'answer': 0.1, 'search': 0.3, 'model': 1.5, 'tool: order': 0.2, 'database': 1.1} | model
cost: 0.0212
--- a failure
TimeoutError | the end is written: [True, True, True, True, True]
answer 2.6 s ! error: TimeoutError
  search 0.3 s
  model 0.9 s
  tool: order 1.3 s ! error: TimeoutError
    database 1.1 s ! error: TimeoutError
a new root: after the failure 3
--- what to keep
[False, True, True, True, False]
of 1000 ordinary ones: [0, 16, 100, 1000]
```
