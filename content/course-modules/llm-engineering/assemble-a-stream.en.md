An SDK turns a stream of events into a ready message. Do the same yourself: then no failure in the middle of an answer will be a mystery.

`Message.feed(event)` takes in one event and returns the piece of text to show right away, or `""`:

- `message_start`: remember `usage` from `event["message"]`;
- `content_block_start`: a new block with the number `index`. Copy it;
- `content_block_delta`: `text_delta` is added to `text` (and returned), `thinking_delta` to `thinking`, `signature_delta` sets `signature`. `input_json_delta` carries pieces of **text** of the JSON: just collect them;
- `content_block_stop`: for a `tool_use` block, parse the collected JSON into `input`. Nothing collected means `{}`; broken JSON means `None`;
- `message_delta`: the stop reason and the new values of `usage` (they replace the old ones);
- `message_stop`: `finished` is now true;
- `error`: raise `StreamError` with the type of the error;
- skip everything unknown, both events and deltas.

`text` is all the text so far; it can be read at any moment. `calls()` are the tool calls that may be run: if the stream isn't finished, raise `StreamError("the stream broke off")`; if the stop reason isn't `tool_use`, there are none.

## Expected output

```text
[Order 1042 ][comes on][ Monday.]
True end_turn {'input_tokens': 472, 'output_tokens': 15} [{'type': 'text', 'text': 'Order 1042 comes on Monday.'}]
[Let me look.]
{'type': 'thinking', 'thinking': 'An order...', 'signature': 'abc'}
{'type': 'text', 'text': 'Let me look.'}
{'type': 'tool_use', 'id': 'a', 'name': 'find_order', 'input': {'number': 1042}}
{'type': 'tool_use', 'id': 'b', 'name': 'list_orders', 'input': {}}
text: Let me look. | calls: [('find_order', {'number': 1042}), ('list_orders', {})]

cut off: None []
[Order 10]
the connection broke: False 'Order 10'
StreamError: the stream broke off
[Or]
StreamError: overloaded_error
```
