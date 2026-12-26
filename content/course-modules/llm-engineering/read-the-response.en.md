Write the layer between an API and your app: what came back, can it be used, and how much did it cost?

`read(response)` returns a `Reply`:

| `stop_reason` | `status` |
| --- | --- |
| `end_turn`, `stop_sequence` | `ok`, or `empty` if there's no text |
| `max_tokens` | `cut` |
| `tool_use` | `tools` |
| `refusal` | `refused` |
| anything else | `unknown` |

- `text` is all the text blocks joined together, without spaces around the result; skip the blocks of other types, including ones you've never heard of;
- `calls` are the `tool_use` blocks, but **only** with the status `tools`: in a cut answer a call may have come with half of its parameters.

`cost(usage, price)` is the price of a request. There are four kinds of tokens: `input_tokens`, `output_tokens`, `cache_read_input_tokens`, `cache_creation_input_tokens`. A field may be missing or `None`. Prices are per million tokens.

`Meter` adds up the responses. `cached` is the share of the input tokens read from the cache: `input_tokens` contains only those that did **not** go through the cache, so the whole input is the sum of three fields. Without any requests it's `0.0`.

## Expected output

```text
Reply(status='ok', text='Order 1042 comes on Monday.', calls=[])
Reply(status='cut', text='Order 1042 comes on Mon', calls=[])
Reply(status='tools', text='Let me look.', calls=[{'type': 'tool_use', 'id': 'toolu_1', 'name': 'find_order', 'input': {'number': 1042}}])
Reply(status='empty', text='', calls=[])
Reply(status='refused', text='', calls=[])
ok unknown
0.0070 0.0052
10 requests, $0.0604, 87% of the input came from the cache
without a cache it would be $0.1860
nothing yet: 0.0
```
