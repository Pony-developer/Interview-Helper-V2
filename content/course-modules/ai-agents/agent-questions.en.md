At interviews about agents they rarely ask for definitions. They're more likely to give a situation and watch what you think about first: a model, or limits, errors and people.

## Before launch: a checklist

**Is an agent needed?** The path can't be written down in advance, the result can be checked, and a mistake can be corrected.

**The loop.** Limits on steps, tokens, time and money. Protection against circles. A distinct reason for stopping. Continuation after a crash without repeating actions.

**Tools.** Few and different. Short results. Errors that say what to do next.

**Context.** What stays in it, what goes to files, when it's compacted.

**Safety.** A person's rights, not an administrator's. Permission for every call in code. The irreversible only after approval. A way out is closed after reading strangers' texts.

**Quality.** A set of tasks from real failures, several trials, a check of the outcome.

**Observation.** A full trace of each run, a journal of actions, an alarm by price, a red button.

## Frequent questions

**How does an agent differ from a workflow?**
In who chooses the next step: the model or your code. A workflow is cheaper, faster and more predictable, so an agent is taken only when the path isn't known in advance.

**The agent has been going round in circles for ten minutes. What do you do?**
Now: a limit and a stop. Then I open the trace and look at what it gets in reply to the repeated call. Most often it's an error or an empty result which doesn't make clear what to change. I correct the text of the tool, add a check for repetitions and add this case to the tests.

**How do you protect it from prompt injection?**
I assume that one day the model will give in. So I limit the consequences: the least rights, no way out after reading strangers' texts without a person, confirmation built from the arguments. Filters and instructions in the prompt are an addition, not the protection.

**How do you know that the new version is better?**
A set of tasks with a check of the state of the world, several trials for each one, a comparison by task. I look separately at what's become worse, at the price of a successful task and at a few trajectories by eye.

**When do you need several agents?**
When a side job fills the context, when the parts are independent, or when different rights are needed. I begin with one, and add an assistant as a tool.

**What would you do with a task that lasts for several hours?**
A plan and a journal of progress in files, small steps with a check after each, saving after every action. A new session begins by reading the notes and not with a compacted history of a hundred steps.

**What is MCP and why is it needed?**
An open protocol between an application and tools. A server written once is connected to any compatible client. It doesn't make the tools safe: descriptions and results from someone else's server are data that can't be trusted.

**The agent is too expensive. Where do you begin?**
With the trace: what takes up the input tokens. Usually it's the history and long results, so caching the prefix, short results, clearing old ones. Then fewer steps through better tools, and only then a cheaper model, with a check on the tests.

## A task at the board

"Design an agent that handles requests for refunds." A good order for an answer:

1. **Clarify**: how many requests a day, what sums, what a mistake costs, what people do now.
2. **Divide**: what's a workflow (find the order, check the time limit) and what needs a model (understand the letter).
3. **Tools and rights**: reads the order of this client only; a refund up to 500 UAH itself, above that through a person.
4. **What can go wrong**: a repeated refund, a deceptive letter, an unavailable payment system.
5. **How you'll measure**: 50 past requests with known decisions.
6. **How you'll launch**: at first it only suggests, then small sums, then more.

Notice that the name of a model or a framework isn't there. If they ask, say it at the end and explain why.
