The same algorithms are tested in different settings, and each setting judges something slightly different. Ask the recruiter about the format in advance. It's a normal question: "Will I run the code? Which editor? May I look at documentation? Is an AI assistant allowed?"

## The common formats

| Format | What it looks like | What it judges most | Prepare by |
| --- | --- | --- | --- |
| online assessment | 1–3 tasks on a platform with hidden tests and a timer | correctness, complexity, speed | timed practice, reading the constraints |
| live coding | 30–60 minutes in a shared editor with an interviewer | your reasoning, communication, clean code | solving aloud |
| whiteboard | no compiler, often on site | the idea, tracing by hand | writing code on paper and tracing it |
| take-home task | hours or days, a small project | structure, tests, README, judgement | knowing how to defend every decision |
| code reading and debugging | an unfamiliar project with a bug or a slow part | understanding other people's code | reading open-source code, profiling |
| AI-assisted round | a project and an AI assistant in the editor | how you direct and **check** the assistant | the section below |

## Rounds where AI is allowed

This format appeared at large companies recently. Meta announced it in 2025: press and candidates describe an hour with one project of several files and a built-in assistant instead of two separate puzzles. In 2026 Google confirmed a pilot in the USA that allows its assistant in a round on understanding, debugging and optimising existing code. Details change quickly and differ between companies, so trust the recruiter's letter, not an article (or this lecture).

What such a round checks:

- **Do you understand the task without the assistant?** Restate it, ask about the limits, choose the approach yourself.
- **Can you give a precise order?** "Write `Merge(int[][] items)` for closed intervals, sort by start, don't change the input" gets better code than "solve this".
- **Do you check the answer?** This is the main one. Generated code often looks right and fails on an empty input, duplicates, overflow, or a hidden O(n²).
- **Can you explain every line?** "The assistant wrote it" isn't an answer. If you can't explain a line, rewrite it.

A working order:

1. Read the code or the task and say what you see.
2. Choose the algorithm and **name its complexity before** you ask for code.
3. Ask for one small piece at a time.
4. Read what came back, trace one example, run the edge cases.
5. If it's wrong, find the reason yourself first; pasting the error back again and again looks like guessing.

### What to look for in generated code

| Sign | Ask |
| --- | --- |
| `list.Contains`, `Insert(0, …)`, `OrderBy` inside a loop | is the complexity still what we agreed on? |
| `int` for sums and products | what is the largest possible value? |
| `lo`, `hi`, `mid` | does it stop when two elements are left? |
| a method you've never seen | does it exist in this version of .NET? |
| changes the input array | is that allowed? |
| handles a case nobody asked about | is it needed, or does it hide a misunderstanding? |

## If AI isn't allowed

Then don't use it: a hidden assistant is treated as cheating, interviewers ask follow-ups precisely to notice it, and some companies have brought back on-site rounds for that reason. If the rules are unclear, ask before you start.

## Do you still need algorithms?

Yes, and the reason is practical. To choose between two generated solutions you must see which one is O(n²). To notice a wrong boundary in a binary search you must know what a right one looks like. The part that got cheaper is typing; the part these rounds judge is deciding and checking.

## How to practise

- Solve the problem yourself **first**, then ask an assistant for its version and compare the complexity and the edge cases.
- Ask it for a solution with one deliberate bug and find the bug by tracing.
- Take a finished practice from this course and explain it aloud line by line, as if someone else had written it.
- Keep at least half of your practice without any assistant: most rounds are still like that.
