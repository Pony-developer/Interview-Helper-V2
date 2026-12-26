A long answer is written for 10–20 seconds. If the user looks at a spinner all this time, the app seems broken. If the text appears word by word, it seems fast, though the last word comes at the same moment.

## What we measure

```python
def times(first, speed, tokens):
    """Seconds until the first token, tokens per second, length of the answer."""
    return first, first + tokens / speed

for name, first, speed, tokens in [("a short answer", 0.6, 60, 60), ("a long answer", 0.6, 60, 900), ("a long one after thinking", 8.0, 60, 900)]:
    start, end = times(first, speed, tokens)
    print(f"{name}: with a stream one reads after {start:.1f} s, without it after {end:.1f} s")
```

```text
a short answer: with a stream one reads after 0.6 s, without it after 1.6 s
a long answer: with a stream one reads after 0.6 s, without it after 15.6 s
a long one after thinking: with a stream one reads after 8.0 s, without it after 23.0 s
```

- **Time to first token** (TTFT) is how long the user waits for the beginning. A long input and reasoning increase it.
- **Speed**, in tokens per second, decides how long the rest will take.

Streaming doesn't make reasoning visible: with a model that thinks first there'll be a pause. Show that work is going on: "Looking at the order…".

## In code

```python
import anthropic

client = anthropic.Anthropic()

with client.messages.stream(
    model="claude-opus-5-6",
    max_tokens=8000,
    messages=[{"role": "user", "content": "How do I choose a lamp for a desk?"}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
    message = stream.get_final_message()
print(message.stop_reason, message.usage.output_tokens)
```

The SDK collects the whole message itself, so after the stream you check the stop reason and write down the usage as usual. By the way, a stream is useful even without a user: a long request without it may hit a network timeout.

## What goes over the wire

Under the hood these are server-sent events, which you parsed in the Python course. In the Messages API the order is as follows:

| Event | What it carries |
| --- | --- |
| `message_start` | an empty message and the number of input tokens |
| `content_block_start` | the beginning of a block: text, reasoning or a tool |
| `content_block_delta` | a piece of the block: `text_delta`, `input_json_delta`… |
| `content_block_stop` | the block is complete |
| `message_delta` | the stop reason and the number of output tokens |
| `message_stop` | everything is complete |

There are also `ping` (the connection is alive) and `error`. New kinds of events may appear, so skip those you don't know.

Other providers have other names, but the same idea: a beginning, pieces, an end.

## From the model to the browser

The key is on the server, so the text passes through it: the provider → your server → the browser. On this path:

- **Turn off buffering.** Nginx, a CDN or compression may collect the pieces and hand them over all at once. This is the most common reason for "locally it streams, but in production it doesn't".
- **Watch for the reader leaving.** If the user has closed the tab, stop the request to the model, otherwise you'll go on paying for text that nobody reads.
- **Save the answer on the server**, not in the browser: the connection may break after the model has finished.
- **Give a "Stop" button.** Save the unfinished text with a mark.

## Errors in the middle

The status 200 was sent before the first token. If the service fails afterwards, an `error` event arrives or the connection simply breaks. So:

- an answer is complete **only after the last event**;
- don't quietly repeat the request: the user has already read half of it, and the new answer will be different. Mark the text as unfinished and offer to try again;
- don't carry out the actions of an unfinished answer.

## Displaying unfinished text

- **Markdown** falls apart in the middle: an unclosed ` ``` ` or half of a table. Use a component that can handle unfinished markup, and don't redraw everything with each token: several times a second is enough.
- **JSON** can't be parsed until it's complete. For an interface that's filled in gradually, there are partial parsers, but use the data only after the full check.
- **Never insert the text as HTML** without cleaning: a model may repeat a `<script>` from somebody else's document.

## When a stream isn't needed

If the answer is read by a program, a stream only complicates things: a classifier, an extraction of fields, a night report. The exception is a very long answer, where a stream protects from a timeout, and the SDK will put it together into an ordinary message.

And when an answer must be checked **before** it's shown (medicine, finance), a stream gets in the way: words that have been shown can't be taken back. Then show the progress of the work rather than the text.
