Plug-ins and custom APIs run on the server, inside the Dataverse transaction, often with more power than the user who triggered them. That makes them the place where an access-control bug turns into a real privilege escalation.

## Whose rights?

```csharp
public void Execute(IServiceProvider serviceProvider)
{
    var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));
    var factory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));

    var asUser   = factory.CreateOrganizationService(context.UserId);  // the step's "run in user's context"
    var asSystem = factory.CreateOrganizationService(null);            // SYSTEM: no security checks
}
```

- `context.InitiatingUserId` is the user who started the operation.
- `context.UserId` is the user the step runs as: the initiating user by default, or the user chosen in **Run in User's Context** on the step registration.
- A service created with `null` runs as **SYSTEM** and ignores security roles.

Rule: **use the caller's rights by default.** Elevate only for a specific, reviewed reason (for example, writing to an audit table users can't write to), and then make sure the elevated code can't be steered by the caller to read or change other records. A plug-in that takes an id from the input and reads it as SYSTEM is an IDOR that bypasses the whole security model.

The same applies to `CallerId` impersonation in the SDK: the impersonating account needs the "Act on Behalf of Another User" privilege, which is powerful; give it only to the service account that really needs it.

## Custom APIs

A custom API is a message anyone can send through the Web API or SDK, not just your button.

- Set **`ExecutePrivilegeName`** to a privilege that only the intended roles have; Dataverse then refuses callers without it before your code runs.
- **`IsPrivate`** only hides the API from metadata; it isn't a security control.
- **`AllowedCustomProcessingStepType`** controls whether others can register plug-ins on your API: choose **None** or **Async Only** when third-party code must not alter it synchronously.
- Validate every request parameter as untrusted input, and return only what the caller may see.

## Validate on the server

- Do validation that matters in **PreValidation / PreOperation** steps, not only in form scripts: imports, flows and the Web API skip your forms.
- Don't trust the `Target`: a caller can include any column in an update. If `discountpercent` may be changed only by managers, check it in the plug-in, or protect it with column security.
- Use `PreEntityImage` for the old values instead of trusting values the caller sent.
- Build queries with `QueryExpression` / `QueryByAttribute`, or XML-escape values in FetchXML.

## Errors and logging

- Throw `InvalidPluginExecutionException` with a **user-friendly** message; don't put stack traces, FetchXML, connection details or other records' data into it.
- `ITracingService` output is stored in the plug-in trace log (when enabled) and readable by admins: never trace secrets, tokens or full personal records.
- Don't swallow exceptions and continue with half-done work (OWASP A10): failing the transaction is the safe outcome.

## Configuration and secrets

Pass secrets through the **secure configuration** of the step or, better, environment variables backed by Key Vault (module 6). Unsecure configuration is exported with the solution.

The best secret is the one that doesn't exist. With **Power Platform managed identity** a plug-in gets a token for Key Vault, Storage or your own API without any stored credential:

```csharp
var identity = (IManagedIdentityService)serviceProvider.GetService(typeof(IManagedIdentityService));
string token = identity.AcquireToken(new[] { "https://vault.azure.net/.default" });
```

Entra ID trusts the plug-in because its assembly or package is **signed with your certificate** and the environment id matches, so protect that certificate like a production secret, and use a self-signed one only in development. Never trace the token.

## The sandbox

Plug-ins in Dataverse online run in **sandbox isolation**: no file system, no registry, no direct process or OS access, and outbound network access only over HTTP/HTTPS to named hosts (no raw IP addresses). That limits what a malicious or compromised plug-in can do, but it doesn't make your logic safe: everything above is still your job. Assemblies can be signed, and **plug-in packages** (dependent assemblies) should come from your own build pipeline only.
