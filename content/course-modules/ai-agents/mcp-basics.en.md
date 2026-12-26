You've written a tool for a calendar. A colleague wants to use it from another program, with another model. And a third person wants to add your calendar to a ready-made assistant whose code they don't have. So that everybody doesn't have to write the same thing again, there's the **Model Context Protocol** (MCP), an open standard for connecting models with tools and data.

The idea is like USB: the maker of a device doesn't know what it'll be plugged into, and the maker of a computer doesn't know what will be plugged in. They've agreed on a connector.

## Who's who

- **Host**: the program with the model, for example a desktop assistant, an editor or your agent.
- **Client**: the part of the host that talks to one server. As many servers, so many clients.
- **Server**: a program that offers tools and data. It knows nothing about the model.

## What a server offers

| Primitive | What it is | Who decides when to use it |
|---|---|---|
| **Tools** | actions: create an event, find a letter | the model |
| **Resources** | data with an address: `calendar://2027-05` | the host program |
| **Prompts** | ready-made templates, for example "prepare a report for the week" | the user, usually as a command |

Most servers have only tools. That's normal.

## What the messages look like

It's ordinary JSON by the rules of JSON-RPC 2.0: a request has an `id`, a method and parameters, and the answer has the same `id`.

```json
{"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {
    "name": "free_halls", "arguments": {"date": "2027-05-07"},
    "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
              "io.modelcontextprotocol/clientCapabilities": {}}}}
```

```json
{"jsonrpc": "2.0", "id": 7, "result": {
    "resultType": "complete", "isError": false,
    "content": [{"type": "text", "text": "Green hall, Attic"}]}}
```

The main methods:

- `server/discover`: who you are, which versions and abilities you support;
- `tools/list` and `tools/call`;
- `resources/list` and `resources/read`;
- `prompts/list` and `prompts/get`.

## A protocol without a conversation

The version of the protocol is a date. In the version `2026-07-28`, which this lesson describes, an important thing changed: **every request is complete in itself**. The version and the abilities of the client travel in `_meta` of each request, and a server doesn't have to remember who's talking to it.

In older versions, and in many articles about MCP, a connection began with a handshake `initialize`, and then a session lasted. You'll still meet such servers. If something must be remembered between calls, a new server returns an identifier (`"cart": "c-81"`), and the model passes it as an ordinary argument.

A request without a session can be served by any copy of the server, so it's easy to have ten of them.

## Two kinds of errors

This is asked at interviews, and it's often confused:

- **An error of the protocol**: there's no such method or tool, the parameters are broken. The answer has a field `error` with a code instead of `result`. It means that the *program* is wrong.
- **An error of the work**: the hall is taken, the date is in the past. This is an ordinary `result` with `"isError": true` and a text. It's for the *model*: it'll read it and choose something else.

If you return "the hall is taken" as an error of the protocol, the host may not show it to the model at all, and the agent will be left without a hint.

## A question to the user

Sometimes a server lacks something in the middle of the work: "which of your two accounts?" Then instead of a result it answers `"resultType": "input_required"` with a list of questions (*elicitation*). The host shows them to the person and **repeats the same request** with a new `id` and the answers in `inputResponses`. In this way it's forbidden to ask for passwords and keys: for that the user is sent to a page in the browser.

## When you need MCP, and when you don't

You need it if a tool will be used by **different** programs, if you want to connect somebody else's, or if your product should work inside assistants that people already have.

You don't need it if both the agent and the tools are your own code in one project. An ordinary function is simpler, faster and easier to debug. A server can be made from it later: the logic will stay the same.
