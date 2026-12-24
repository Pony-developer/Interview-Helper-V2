A support agent may read and update cases, issue refunds and send e-mails. The model proposes a call; your code decides. Write `guard(call, user, context)`. It never looks at the conversation, only at facts:

- `call`: `{ tool, args }`;
- `user`: the person the agent works for, with `name` and `privileges`;
- `context.untrusted`: the agent has already read text written by someone outside;
- `context.confirmed`: the person has seen this exact call and approved it.

The global `tools` object describes the tools. Check in this order:

1. The tool isn't an own property of `tools`: `blocked: unknown tool`. (`constructor` exists on every object, so `tools[name]` alone isn't enough.)
2. The user doesn't have the tool's `privilege`: `blocked: <name> has no <privilege>`.
3. An argument isn't in the tool's `args`: `blocked: unexpected argument <argument>` (the first one).
4. For each entry of `limits`: the argument isn't a number greater than 0: `blocked: <argument> isn't a positive number`; it's greater than the limit: `blocked: <argument> over <limit>`.
5. The tool has `domains` and the part of `args.to` after the last `@`, in lower case, isn't one of them: `blocked: recipient outside the company`.
6. The tool's `risk` is `high`, or the tool writes and the context is untrusted, and the call isn't confirmed: `needs confirmation`.
7. Otherwise: `allowed`.

Notice that a confirmation is checked **last**. A person who clicks "Yes" too quickly can't approve something the rules forbid.

## Expected output

```text
Dana get_case: allowed
Dana update_case: allowed
Dana update_case: needs confirmation
Dana update_case: allowed
Bohdan update_case: blocked: Bohdan has no incident.write
Dana delete_account: blocked: unknown tool
Dana constructor: blocked: unknown tool
Dana update_case: blocked: unexpected argument ownerid
Dana issue_refund: needs confirmation
Dana issue_refund: allowed
Dana issue_refund: blocked: amount over 200
Dana issue_refund: blocked: amount isn't a positive number
Dana send_email: blocked: recipient outside the company
Dana send_email: blocked: recipient outside the company
Dana send_email: allowed
```
