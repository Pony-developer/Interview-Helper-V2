Half of the questions at an interview aren't about technology. They ask how you work with people and what you do when things go wrong. DevOps especially: the job is all about cooperation and trouble.

## STAR

| | Question | Share of the answer |
| --- | --- | --- |
| **S**ituation | Where and when? | 10 % |
| **T**ask | What had to be done? | 10 % |
| **A**ction | What did **you** do, and why? | 60 % |
| **R**esult | How did it end? Numbers! | 20 % |

Say "I", not "we": it's you they're hiring.

## An example

> *"Tell me about the hardest incident."*

**S:** "In my previous company payments stopped at the height of a sale, at 8 p.m."
**T:** "I was on call and had to restore them."
**A:** "I saw on the graph that errors had started at once after a deployment, so I didn't look for the cause but rolled back: that took three minutes. Then I told the support team. The next day I found that a new version opened a connection for every request. I wrote a postmortem and suggested two things: an alert on the number of connections and a load test in the pipeline. I did both myself."
**R:** "The outage lasted eleven minutes instead of an hour, as a similar one had a year before. Since then the test has caught two such mistakes before production."

Why it's good: the candidate **mitigated first**, communicated, found a *systemic* cause, and there are numbers.

## Prepare five stories in advance

1. An **incident** and what you learned.
2. Something you **automated**: how long it took before and after.
3. A **disagreement** with a colleague or a boss, and how it was settled.
4. **Your own mistake.** Honestly. "I don't make mistakes" is the worst answer.
5. Something you **learned by yourself** for the task.

One story often suits several questions.

## Typical questions and what's behind them

| They ask | They're checking |
| --- | --- |
| A developer demands production access. What do you do? | Can you find a solution instead of saying "no"? |
| The manager wants a release on Friday night | Can you explain risk in the language of business? |
| You broke production. What next? | Honesty, composure |
| Two tasks, both "urgent" | How do you set priorities? |
| How do you learn new things? | Are you curious? |
| Why are you leaving? | Do you speak badly of people? (Don't!) |

## If you have no experience

Use study projects: "At home I set up a cluster on minikube. When a pod didn't start, I…". A public repository with a pipeline, Dockerfile and Terraform speaks louder than a certificate.

## Your questions to them

Not asking is a bad sign. Good ones:

- What does the first month look like?
- What hurts most in your delivery today?
- How does a change get from a commit to production, and how long does it take?
- What was changed after the last incident?
- How is on-call organised and paid?

## On the day

Don't know? Say so: "I haven't worked with it. I think it's like X, and I'd start by reading about Y". Think **aloud**: silence can't be assessed. Asked a question too broad? Narrow it. And it's fine to ask for a minute to think.
