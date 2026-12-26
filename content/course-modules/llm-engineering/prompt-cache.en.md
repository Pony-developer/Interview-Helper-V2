Write a model of the provider's cache, and then a request that this cache likes.

A request consists of pieces: tools, the system prompt, messages. `marks` are the places where the beginning should be saved: mark 2 means "the first two pieces".

`Cache.ask(pieces, marks, now)` returns `Usage`:

1. find the **longest** saved beginning that coincides with the beginning of the request and hasn't expired (`until >= now`). It mustn't be longer than the last mark. These tokens are `read`, and the reading moves the timer: `now + ttl`;
2. save the beginning for each mark if it has at least `minimum` tokens; also until `now + ttl`. `write` is how many tokens the longest of them has beyond those read (nothing to add means 0);
3. everything else is `fresh`. Without marks, the cache isn't used at all.

`build(tools, rules, facts, history, question)` returns the pieces and the marks:

- every tool is a separate piece: JSON with sorted keys, and the tools themselves go by name, so that the same set always gives the same text;
- then `rules`, then the messages of the history as they are;
- the last piece is `facts`, a newline and the question. The name and the time belong here: they change;
- two marks: after `rules` (this beginning is common to all users) and at the very end (the next request of this chat will begin with it).

The checks compare the same chat in two versions. In the careless one the time stands at the beginning. (For simplicity, a record for an hour costs as much here as one for five minutes. With real providers it's dearer.)

## Expected output

```text
the first time: Usage(read=0, write=200, fresh=10)
the same beginning: Usage(read=200, write=0, fresh=10)
only a is common: Usage(read=100, write=100, fresh=0)
the timer was moved: Usage(read=200, write=0, fresh=10)
too late: Usage(read=0, write=200, fresh=10)
another order: Usage(read=0, write=200, fresh=10)
too short to be saved: Usage(read=0, write=0, fresh=10) Usage(read=0, write=0, fresh=10)
nothing is marked: Usage(read=0, write=0, fresh=210)
6 [3, 6] ['find_order', 'refund'] True "Olha, 10:00\nWhere's my lamp?"
the order of the tools doesn't matter: True
careless: (51248, 0)
stable: (7317, 38779)
the next user, the same rules: Usage(read=1374, write=2, fresh=0)
they answer once in 10 minutes: (51912, 0) | with an hour in the cache: (7317, 38779)
```
