A model can't look into your database. But it can ask: "call `find_order` with the number 1042". Your code does this and sends back the result, and the model continues. This is called *tool use* or *function calling*.

## How it goes

1. You send the messages and a **list of tools**: a name, a description and a schema of the arguments.
2. The model either answers with text or returns a `tool_use` block with a name and arguments. The stop reason is `tool_use`.
3. **Your code** checks the arguments and runs the function.
4. You add two messages to the conversation: the model's response, whole, and a `tool_result` with the same `id`.
5. You ask the model again. Everything repeats until it answers with text.

The model doesn't run anything itself. It only writes *what it would like to call*. Between a wish and an action there's your code, and it has the last word.

```python
messages = [{"role": "user", "content": "Where is order 1042?"}]

# the response of the model
messages.append({"role": "assistant", "content": [
    {"type": "text", "text": "Let me look."},
    {"type": "tool_use", "id": "toolu_01", "name": "find_order", "input": {"number": 1042}},
]})
# your answer
messages.append({"role": "user", "content": [
    {"type": "tool_result", "tool_use_id": "toolu_01", "content": '{"status": "sent", "arrives": "Monday"}'},
]})
for message in messages:
    kinds = message["content"] if isinstance(message["content"], str) else [block["type"] for block in message["content"]]
    print(message["role"], kinds)
```

```text
user Where is order 1042?
assistant ['text', 'tool_use']
user ['tool_result']
```

Note that the result goes in with the role `user`: for the model, everything that doesn't come from itself is input.

## Describing a tool

```python
import anthropic

tools = [{
    "name": "find_order",
    "description": "Find an order of the current customer by its number. Call it whenever the customer asks "
                   "about the state, delivery or contents of an order. Returns the status and the day of arrival.",
    "input_schema": {
        "type": "object",
        "properties": {"number": {"type": "integer", "description": "The order number, 4 digits, for example 1042"}},
        "required": ["number"],
        "additionalProperties": False,
    },
    "strict": True,
}]

client = anthropic.Anthropic()
response = client.messages.create(
    model="claude-opus-5-6", max_tokens=2000, tools=tools,
    messages=[{"role": "user", "content": "Where is order 1042?"}],
)
```

`strict` turns on the same check by a schema that you know from the previous module: the arguments will have the right form. Whether they make sense is still up to your code.

SDKs can make the schema from a function with type hints and run the whole loop for you. That's convenient, but write the loop yourself once: in the practice it takes thirty lines, and afterwards you'll understand what a library is doing.

## Several calls at once

If the calls don't depend on each other, a model often asks for several in one response. Run them at the same time and return **all the results in one message**. Each call must get its result, even a failed one: without it the next request is an error.

## When something goes wrong

- **The tool failed**: return a result with `"is_error": true` and a clear text. The model will correct an argument, choose another way or tell the user honestly.
- **There's no such tool, or the arguments don't fit**: the same, name what's allowed.
- **An unexpected exception**: write the details to your log and only "the tool doesn't work now" to the model. A stack trace may contain passwords and addresses, and everything the model has read may end up in an answer.
- **The response was cut off** by `max_tokens`: don't run the calls in it, their arguments may be incomplete.
- **The model goes in circles**: set a maximum number of steps.

## Should the model use a tool?

By default it decides for itself. The parameter `tool_choice` can forbid tools, and with some models it can demand one; newer ones may not allow this and return an error. It's more reliable to write clearly in the description and the system prompt *when* a tool is needed.

And if you need not an action but just an answer of a certain form, that's no longer a job for a tool: use output by a schema.

## Ready-made tools of the provider

Many providers have tools that work on **their** side: web search, running code, reading files. They need no loop of yours: you turn them on in the request and get the result in the same response. They're usually paid for separately, and web pages found this way are somebody else's text, with all the dangers this brings.
