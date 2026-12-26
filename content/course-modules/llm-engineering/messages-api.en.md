APIs of different providers differ in the names of fields, but the idea is the same: you send a list of messages, and you get a message, the reason why it ended and a bill.

## A request

Here's a request with the Python SDK of Anthropic:

```python
import anthropic

client = anthropic.Anthropic()   # takes the key from the environment

response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=2000,
    system="You help the support operators of an online lamp shop. Answer in one or two sentences.",
    messages=[
        {"role": "user", "content": "Where is order 1042?"},
        {"role": "assistant", "content": "It was sent on Friday and arrives on Monday."},
        {"role": "user", "content": "And if nobody is at home?"},
    ],
)
```

And here's the same with OpenAI:

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-6.3-astra",
    instructions="You help the support operators of an online lamp shop. Answer in one or two sentences.",
    input=[
        {"role": "user", "content": "Where is order 1042?"},
        {"role": "assistant", "content": "It was sent on Friday and arrives on Monday."},
        {"role": "user", "content": "And if nobody is at home?"},
    ],
)
print(response.output_text)
```

Models are renewed several times a year, so take their current names from the provider's documentation and keep them in the settings, not all over the code. Many other services, including programs that run open models on your own server, imitate the OpenAI format: they need only another address and name.

Note: the **whole** conversation goes into every request. The answer of the assistant in the middle is just text you've saved and sent back.

## A response

The body that comes back from the Messages API looks like this:

```python
response = {
    "role": "assistant",
    "content": [
        {"type": "thinking", "thinking": "", "signature": "..."},
        {"type": "text", "text": "The courier will call and agree on another time."},
    ],
    "stop_reason": "end_turn",
    "usage": {"input_tokens": 71, "output_tokens": 38},
}
text = "".join(block["text"] for block in response["content"] if block["type"] == "text")
print(text)
print("complete:", response["stop_reason"] == "end_turn")
```

```text
The courier will call and agree on another time.
complete: True
```

The content is a **list of blocks**. A block may be text, reasoning, a request for a tool, or something the provider adds next year. So don't write `content[0].text`: go through the blocks and pick those you need.

## Why it ended

| `stop_reason` | What it means | What to do |
| --- | --- | --- |
| `end_turn` | the model has finished | use the answer |
| `max_tokens` | your limit has run out | don't show it as complete; raise the limit |
| `tool_use` | the model asks for a tool | run it and send the result: module 6 |
| `refusal` | the model declined to answer | show a clear message, don't repeat in a loop |
| anything else | the list may grow | write it to the log, treat it as a failure |

All of these come with the status 200. An app that looks only at the status will one day show half of an answer as a whole one.

## The bill

In `usage` there's the number of tokens of this very request. Save it: without these records you'll never find out which feature eats the budget.

- Input and output have **different prices**: output is usually several times more expensive.
- Reasoning is counted as output, even if you can't see it.
- Tokens read from the **cache** are counted separately and cost much less: more on this in module 9.

The number of tokens can also be found **before** sending: providers have a separate request for counting.

## The key

- The key lives on the **server**: in an environment variable or a secret store. Not in the code, not in the repository and never in the browser or a mobile app.
- Separate keys for development and production, and a monthly spending limit for each.
- If a key has got into a commit, deleting the line isn't enough: revoke the key.

## A thin layer of your own

Don't scatter calls to the SDK all over the app. Write one module with a function such as `ask(messages, **settings)`: it holds the name of the model, the timeouts, the logging and the reading of the response. You'll replace the model in one place and slip in a fake for the tests.

But don't build a "universal" layer for all providers in advance: they differ in tools, caching and reasoning, and the common part turns out to be the poorest one.
