## HTML web resources

An HTML web resource is a small page served from your org's domain, often inside an iframe on a form or opened as a dialog. Because it runs on the same origin as the app, an XSS in it is an XSS in Dynamics 365.

**Input.** A web resource receives data through its URL: the `data` parameter (from `openWebResource` or the form's web resource properties), plus `id`, `typename`, `orgname`, `userlcid` when "pass record object-type code and unique identifier" is on. Anyone can send a colleague a link with crafted parameters, so:

- read parameters with `URLSearchParams`, never with string splitting;
- the `data` value is itself a query string: parse it again, and expect every value to be URL-encoded inside it;
- validate each value: a GUID against the GUID pattern, a mode against an allow-list, a length limit on text;
- reject duplicated parameters instead of guessing which one wins.

**Output.** Build the DOM with `textContent` and `createElement`; if you must produce HTML strings, encode with a single, tested `escapeHtml`. Load data through `Xrm.WebApi` (with `parent.Xrm` or `ClientGlobalContext.js.aspx`) so that it is filtered by the user's privileges, instead of passing record data in the URL.

**Structure.** Put scripts in separate `.js` web resources, not inline `<script>` blocks and `onclick` attributes, so the page keeps working under a strict CSP.

## Libraries and PCF controls

- Ship third-party libraries as web resources in your solution, at a pinned version, rather than loading them from public CDNs at run time (supply chain, CSP, availability).
- Keep them updated: an old jQuery or Bootstrap with known XSS issues is a finding in every audit. Run `npm audit` for PCF projects and check the lock file into source control.
- PCF controls render inside the app's DOM: the same XSS rules apply to `innerHTML` and to libraries that render HTML from data.
- A PCF control that calls external services declares their domains in the `external-service-usage` element of its manifest (which also makes the control premium) and calls a custom API on the server for anything that needs a secret.

## Ribbon commands and the command bar

Commands are UI. An enable rule that hides "Approve" from non-managers is convenient, not secure. Implement the action as a **custom API** whose `ExecutePrivilegeName` requires a privilege only managers' roles have (or check the caller's roles in the plug-in), and let the button call it. Now the rule holds for the button, the Web API, flows and the SDK alike.

## File uploads and attachments

Notes, file and image columns and email attachments accept user files. In system settings, **blocked file extensions** and **allowed / blocked MIME types** limit what can be uploaded; keep executable and script types (`.exe`, `.js`, `.html`, `.svg` with script) blocked, and set a sensible maximum size. Malware scanning is available for some storage scenarios; files that integrations pull out of Dataverse should still be scanned before anyone opens them.

## Tooling that catches mistakes

- **Solution checker** (in the maker portal, the PowerApps checker PowerShell module and Power Platform Build Tools for pipelines) flags `eval`, deprecated APIs, unsupported DOM access, synchronous requests and other web resource issues. Run it in CI and fail the build on critical findings.
- **ESLint** with a security plugin on web resource and PCF source code.
- **Code review** with a short checklist: input parsed and validated, output encoded, no secrets, no `eval`, no new external origins.
