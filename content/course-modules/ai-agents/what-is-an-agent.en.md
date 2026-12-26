The word "agent" is put on everything today, from a chat window to a script with one request. In this course it has one exact meaning: **a system in which a model decides what to do next**, and does so in a loop until the task is finished.

## Who holds the steering wheel

Compare two programs that answer the letters of an event agency.

```python
def workflow(letter):                       # the order of the steps is in the code
    kind = ask(f"What kind of letter is it? {letter}")
    facts = ask(f"Write out the facts for a letter of the kind {kind}: {letter}")
    return ask(f"Write an answer from these facts: {facts}")

def agent(letter):                          # the order of the steps is chosen by the model
    messages = [{"role": "user", "content": letter}]
    while True:
        answer = ask_with_tools(messages)
        if not answer.tool_calls:
            return answer.text
        messages += [answer.message, run_tools(answer.tool_calls)]
```

The first one is a **workflow**: models and tools are called along paths that a programmer wrote in advance. The second one is an **agent**: today it looks into the calendar and answers, and tomorrow it will read three contracts, ask a colleague and only then answer. Nobody wrote those paths.

There's no wall between them, rather a scale: how much is decided by the code, and how much by the model. In real systems they're mixed: a workflow with an agent inside one step is a very common and healthy design.

## What an agent consists of

- **A model** that can call tools.
- **Tools**: how it learns about the world and changes it.
- **Instructions**: the goal, the rules, when to stop.
- **The loop**, also called the *harness*: the code around the model. It runs tools, keeps the history, counts the money, asks for permission.

Beginners think mostly about the model and the prompt. In production the main work is the harness and the tools, and so are most of the lessons of this course.

## What freedom costs

- **Money and time.** Each step sends the whole history again, so an agent uses several times more tokens than a chat about the same thing.
- **Predictability.** Two runs of one task may take different paths. Testing "the step returned X" is no longer enough: one has to test the result.
- **Errors that grow.** A wrong conclusion at step 3 becomes a fact for steps 4–20.

In return you get the ability to solve tasks whose path isn't known in advance: find the cause of a failure, change ten files so that the tests pass, collect information from sources that lead to one another.

## Four questions before you build one

1. **Is the task really open-ended?** If you can draw the steps on a sheet of paper, write them in code.
2. **Is the result worth it?** A task that brings 2 UAH can't bear a run that costs 5 UAH.
3. **Can the model do each of the parts?** Check by hand: give it the material that the tools would return, and look at the answer. If it can't manage in ideal conditions, a loop won't help.
4. **What does a mistake cost, and will it be noticed?** Code is checked by tests, a draft by its reader. If a mistake is dear *and* invisible, keep a person in the loop or don't give the task to an agent.

One "no" is enough to choose something simpler.

| The task | What suits it |
|---|---|
| Find the amount and the date in an invoice | one request |
| Sort letters and prepare a draft for each kind | a workflow |
| Find out why the report shows the wrong total | an agent |
| Pay invoices without anybody looking | neither: a mistake is dear and irreversible |

## Start from the bottom

The usual path to a good system: one request → one request with documents → a workflow → an agent. Go a step higher only when you've **measured** that the lower one isn't enough. Then the test set for comparing is already there, and the simple version stays as a reserve for the day when the complicated one breaks.
