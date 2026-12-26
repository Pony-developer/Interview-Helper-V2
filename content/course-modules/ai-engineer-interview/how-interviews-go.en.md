You know the material of this path. Now the task is a different one: to show it to a stranger in an hour. This is a separate skill, and it can be trained just like any other.

## One name, different jobs

"AI Engineer" is written on very different vacancies. Read not the title but what the person will do:

| What the text says | What it really is | What will be asked the most |
|---|---|---|
| "integrate LLMs, build RAG and agents" | AI Engineer | working with models, evaluation, Python, services |
| "train and improve models" | ML Engineer | machine learning, statistics, training |
| "explore data, find insights" | Data Scientist | statistics, SQL, conclusions for the business |
| "platform, GPUs, deployment" | MLOps | infrastructure, serving, monitoring |
| "publish, invent new architectures" | Researcher | mathematics, papers |

This course is about the first row, with a bit of the second, since they often overlap.

## The usual stages

The order and the number differ, but most often there are from three to six meetings:

1. **A call with a recruiter**, 20–30 minutes: experience, expectations, the format of the next stages.
2. **Coding**, 45–60 minutes: Python, sometimes a task close to work (process a log, write a small agent).
3. **A technical conversation**: machine learning, language models, RAG, agents, evaluation.
4. **System design**: "design an assistant for…".
5. **A take-home task** with a discussion afterwards. Sometimes it replaces the second stage.
6. **A conversation with a manager**: your projects, conflicts, decisions.

Ask the recruiter directly: which stages there are, how long they last, what's allowed to be used, what a good answer looks like to them. This isn't a weakness, and they usually answer.

## May I use an AI assistant?

There's no common rule. Some large companies have added rounds where an assistant is given to everyone, and they look at how you check its work. Others forbid it completely. Between them there's "you may search but not generate".

- Ask **before** the interview, in writing.
- Not allowed means not allowed. Hidden hints are noticeable by the pauses and by the first clarifying question, and after that there's nothing more to talk about.
- Prepare for both: to write without help, and to supervise a helper.

## How many attempts are needed

```python
def at_least_one(chance, attempts):
    return 1 - (1 - chance) ** attempts

stages = {"an answer to the letter": 0.2, "the recruiter": 0.6, "the technical part": 0.4, "the final": 0.5}
offer = 1
for name, share in stages.items():
    offer *= share
    print(f"{name}: {offer:.1%}")
for attempts in (10, 30, 60):
    print(f"{attempts} applications: at least one offer in {at_least_one(offer, attempts):.0%} of cases")
```

```text
an answer to the letter: 20.0%
the recruiter: 12.0%
the technical part: 4.8%
the final: 2.4%
10 applications: at least one offer in 22% of cases
30 applications: at least one offer in 52% of cases
60 applications: at least one offer in 77% of cases
```

The numbers are invented, so put in your own. But the conclusion holds: one refusal says almost nothing about you, and improving the narrowest stage gives more than improving the best one. If letters aren't answered, work on the CV and not on algorithms.

## A plan for four weeks

- **Week 1**: read ten vacancies, write down what repeats, and find your gaps. Refresh Python: one task a day aloud.
- **Week 2**: machine learning and language models. Answer questions aloud, not in your head.
- **Week 3**: RAG, agents, evaluation, system design: two designs on paper with a timer.
- **Week 4**: your projects as stories, two mock interviews with a living person, rest.

An hour a day for a month is better than eight hours on the last weekend: what's repeated with pauses is remembered. You'll write a program for this in the second practice.
