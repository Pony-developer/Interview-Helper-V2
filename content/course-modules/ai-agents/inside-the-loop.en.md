You wrote the simplest loop in the LLM Engineering course: ask the model, run the tools, return the results, repeat. For a chat with two tools that's enough. An agent that works for twenty minutes needs a loop that knows when and how to stop.

## One turn of the wheel

1. **Collect the context**: the instructions, the list of tools, the history.
2. **Ask the model.**
3. **Look at why it stopped**: it wants tools, it has finished, the limit of tokens has run out, it refused.
4. **Run the tools**, having checked the rights and arguments.
5. **Write everything down** and go to the beginning.

Between points 3 and 5 stands all your code: permissions, logs, limits. The model never touches the world directly.

## When to stop

An agent has a lot of reasons to stop, and each one has to be foreseen:

| Reason | What to do |
|---|---|
| The model answered without calling tools | check the result and return it |
| The limit of steps, tokens, money or time | wrap up nicely |
| The same call for the third time | give a hint or stop |
| The answer was cut off or the model refused | don't run its calls, handle it separately |
| The user pressed "stop" | save the state |
| The agent asks a question | wait for a person |

"The model answered without calls" doesn't mean "the task is done". The model may have got tired of trying and written "everything is ready". If a result can be checked with code (the tests pass, the file exists, the sum adds up), check it in the loop, and return a failure to the agent as an ordinary message.

## A budget

Count not just steps but also tokens: the twentieth step costs many times more than the first, because the history has grown.

```python
def run_cost(steps, system=3000, step_out=300, result=1200):
    """The input tokens of a run, if the whole history is sent each time."""
    history, total = system, []
    for _ in range(steps):
        total.append(history)
        history += step_out + result
    return total

for steps in (5, 20, 60):
    inputs = run_cost(steps)
    print(f"{steps:>2} steps: {sum(inputs):>9,} input tokens, the last request alone: {inputs[-1]:>6,}")
```

```text
 5 steps:    30,000 input tokens, the last request alone:  9,000
20 steps:   345,000 input tokens, the last request alone: 31,500
60 steps: 2,835,000 input tokens, the last request alone: 91,500
```

Three times more steps, and more than eight times more tokens. Prompt caching makes the repeated beginning much cheaper, but only if you **add to the end** and don't change what has already been sent.

How to choose a limit: launch the agent on twenty real tasks, look at how many steps the successful ones took, and set two or three times the usual number. A limit that never works protects from nothing, and one that works every day spoils good runs.

## A soft landing

Simply cutting a run off at the limit is a waste: the agent has read fifteen files, and the user gets "limit exceeded". It's better to have two borders:

- at the **soft** one, tell the agent: "2 steps remain, finish and report what's done and what isn't";
- at the **hard** one, make one last request **without tools**, so that the model can only sum up.

And say honestly to the user that the work isn't complete.

## Who writes the loop

- **You.** Thirty lines plus everything from this module. Full control over every step.
- **The SDK of the provider.** In the Python SDK of Anthropic there's a *tool runner*: you give it functions, and it runs the loop itself.

```python
import anthropic
from anthropic import beta_tool

@beta_tool
def free_halls(date: str) -> str:
    """The halls that are free on a date.

    Args:
        date: The date in the form 2027-05-07.
    """
    return "the Green hall (80 people), the Attic (30 people)"

client = anthropic.Anthropic()
runner = client.beta.messages.tool_runner(
    model="claude-opus-5-6", max_tokens=4000, max_iterations=10, tools=[free_halls],
    messages=[{"role": "user", "content": "Which halls are free on 7 May 2027 for 50 people?"}],
)
print(runner.until_done().content)
```

- **A ready-made agent or a hosted service**, where the loop, the work with files and the sandbox are already there.

We'll compare them at the end of the course. Until then we write the loop ourselves: whoever has built it once will understand what any library is doing, and why it's behaving strangely.
