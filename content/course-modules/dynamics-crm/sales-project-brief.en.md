Until now every task stood on its own. In real projects they don't: one business process touches the API, plug-ins, forms, reports and security. This project follows one process from beginning to end.

## The process

```
website form ──► lead ──► qualified ──► opportunity ──► won ──► customer
     (1)         (2)        (4)            (3, 6, 8)      (5)
                                              ▲
                                     sales assistant (7)
```

| Step | What the business wants | Tool |
| --- | --- | --- |
| 1 | leads arrive from the website | Web API |
| 2 | every lead gets a rating at once | plug-in, PreOperation |
| 3 | the pipeline phase follows the probability while the salesperson types | form script |
| 4 | a qualified deal goes to the right person | the app |
| 5 | a won deal starts the onboarding | plug-in on *Win* |
| 6 | management sees the pipeline by rating | FetchXML |
| 7 | an assistant helps with leads, but sees no deals | a role |
| 8 | at the end of the quarter, late deals are put on hold | Web API |

## Why these tools

The interesting part of a project isn't any single step: it's **choosing**. Look at steps 2 and 3. Both set a value automatically, yet one is a plug-in and the other a script:

- the **rating** must also be set for leads that come from the website, where no form runs, so it belongs on the server;
- the **phase** is a help for the person in front of the form, who wants to see it change *while typing*, so it belongs on the form.

Before each practice, ask yourself why that tool was chosen. The quiz at the end asks exactly that.

## Order

The practices build on the same sample data, but each starts from a fresh environment, so you may do them in any order.
