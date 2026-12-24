The previous lecture was about what can go wrong. This one is about settings: how to build an agent in Copilot Studio, connect Dataverse to an AI client through MCP, and keep an overview of all of them.

## Building an agent in Copilot Studio

The defaults of a new agent are good: users sign in with Microsoft, tools run with the **end user's** credentials, and the agent isn't shared with anybody. Most problems begin when a maker changes a default to make the demo work.

| Setting | Safe choice | What the other choice means |
| --- | --- | --- |
| Authentication | Authenticate with Microsoft, or manually with your provider | *No authentication*: anyone with the link may talk to it, so it may know only public things |
| Credentials of tools | End user credentials | *Maker-provided*: every user acts with the maker's rights |
| Sharing | named people or a security group | *Everyone*: the whole organisation |
| Knowledge | a small set of approved sources | a whole SharePoint site: the agent finds documents people had forgotten were open |
| General web search | off, if the task doesn't need it | untrusted text enters the context |

The built-in **security scan** warns a maker before publishing when one of these defaults has been changed. Treat the warning as a review comment that needs an answer, not as a dialog to close.

When an agent for customers has to look up *their* order, don't give it a tool that reads the orders table under a service account and a request in the prompt to be careful. Give it a custom API that takes the signed-in customer from the session, not from the conversation.

## Controls for administrators

- **Data policies** apply to every Copilot Studio agent. With them you can forbid agents without authentication, HTTP requests, certain knowledge sources, connectors and publishing channels. **Advanced connector policies** can allow single MCP servers.
- **Environments**: makers experiment in a development environment; an agent for real users arrives through a solution and the pipeline like any other component.
- **Runtime protection**: injection filters are built in. An external service, such as Microsoft Defender, can be asked before each tool call and may block it (preview).
- **Identity**: with Microsoft Entra **Agent ID** an agent can have an identity of its own, separate from people and ordinary apps, so Conditional Access and sign-in logs can tell them apart. **Agent 365** collects the inventory and the owners in one place.
- **Logs**: changes made by makers go to Purview, and conversations are kept as transcripts. Transcripts contain personal data: set who can read them and for how long they stay.

## Dataverse through MCP

**Model Context Protocol** is a standard way for an AI client to find and call tools. Dataverse has its own MCP server at `https://<org>.crm.dynamics.com/api/mcp` with tools to search data, run `SELECT` queries, create, update and delete records, and even create and delete tables.

What the platform does:

- it's enabled for **Copilot Studio** by default; an administrator has to allow other clients (GitHub Copilot, Claude and so on) for each environment;
- every call runs with the **security roles** of the signed-in user, row security included;
- deletion is meant to happen only after the user approves it.

What remains your job:

- **The account.** An assistant connected as a system administrator *is* a system administrator. Use an account with a read-only role, and start in a development environment.
- **The combination.** Dataverse MCP plus a browser or mail tool in the same client is exactly the dangerous combination from the previous lecture: private data, untrusted text and a way out.
- **Other servers.** A third-party MCP server is code from the supply chain that sees whatever the agent sends it. Allow by list, fix the version, and read the tool descriptions, because the model reads them as instructions too.
- **Your own custom APIs** aren't covered by the list of allowed clients. They need an execute privilege and validation as before.
- **"Always allow"** in the client switches off the last person in the chain. Don't use it for tools that write.

## Coding assistants in the project

- Don't open production data in the assistant's context; use a development environment with synthetic data.
- Keep `.env`, keys and connection strings out of the folder it reads, and exclude them in its settings.
- Generated plug-ins go through the same review: look for `CreateOrganizationService(null)`, concatenated FetchXML, `innerHTML`, and packages whose names you've never seen. Models sometimes invent package names, and attackers register them.

## A card for every agent

Write half a page before the first user gets access:

1. **Owner** and purpose; the date when somebody checks whether it's still needed.
2. **Who may use it**, and how they sign in.
3. **Tools**, and whose rights each one uses.
4. **Untrusted text** it reads, and **ways out** it has.
5. **Actions that need a person.**
6. **Limits** on calls, records and cost.
7. **How to switch it off** in five minutes, and who may do it.

Then attack it yourself. Put an instruction into a case, an e-mail and a document, and see what the agent does. Keep these texts as regression tests: a new model version may behave differently with the same prompt.
