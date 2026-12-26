You've written a loop, limits, permissions, memory and tests by hand. In a real project part of this can be taken ready-made. The question is which part, and what you'll pay for it.

## Four levels

| Level | What you write | What's ready |
|---|---|---|
| Your own loop | everything | only requests to the model |
| A helper from the provider's SDK | the tools | the loop itself |
| A library with an agent inside | the settings and your own tools | the loop, tools for files and commands, permissions, compaction |
| A managed service | a description of the agent | all of this and the servers where it works |

The names change quickly, so remember the levels. At Anthropic these are the Messages API, the **tool runner** in the SDK, the **Claude Agent SDK** and **Managed Agents**. Other providers have similar rows.

## A helper instead of a loop

This is what your first loop from the LLM Engineering course turns into:

```python
from anthropic import Anthropic, beta_tool

client = Anthropic()

@beta_tool
def free_halls(date: str) -> str:
    """Return the halls that are free on a date.

    Args:
        date: The date as YYYY-MM-DD.
    """
    return calendar.free(date)

runner = client.beta.messages.tool_runner(
    model="claude-opus-5-6",
    max_tokens=16000,
    max_iterations=10,
    tools=[free_halls],
    messages=[{"role": "user", "content": "Which halls are free on 7 May 2027?"}],
)
print(runner.until_done().content)
```

The schema of the tool is made from the types and the docstring. The documentation itself recommends writing the loop by hand if you need a person's approval, your own logging or conditions for carrying out a call.

## Frameworks

There are independent libraries that work with different providers: LangGraph, Pydantic AI, the OpenAI Agents SDK, CrewAI, Google ADK and others. They differ mainly in what they put at the centre:

- **a graph of steps with a saved state**: convenient for long processes with pauses and approvals;
- **an agent with typed answers**: closest to ordinary code;
- **a team with roles and handovers**: quick to start, harder to debug.

What they really give: saving of the state, continuation after a pause, tracing, ready connections. What they take: one more layer between you and the model. When an agent behaves strangely, you have to see **the exact text** that went to the model. If the framework doesn't show it, choose another one.

## Managed services

You describe the agent, and the provider keeps its loop, its sandbox and its history. It's convenient when a task lasts for hours and you don't want to look after servers. Before choosing one, find out:

- where the data is stored and for how long, and whether that suits your clients;
- how the agent gets into your internal systems, and who keeps the keys;
- what you pay for besides tokens;
- how to leave: are the prompts, tools and tests yours?

## How to choose

1. If there's a **ready product** for the task, for example an agent for code, don't write your own.
2. If the path is known in advance, you need a **workflow**, and ordinary functions are enough for it.
3. If you need an agent, begin with a **helper or your own loop**: a hundred lines that you understand.
4. Take a framework or a service when you've **run into** something exact: pauses for days, sandboxes, hundreds of runs at once.

And whatever you choose, keep three things independent of it: **the tools** as ordinary functions or MCP servers, **the prompts** in files, and **the set of tasks** for testing. Then changing the framework is a week of work and not a new project.
