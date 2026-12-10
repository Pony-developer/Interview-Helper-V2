import { PROGRAM_WITH } from "../csharp-code";
import type { SlideDef } from "../types";

/**
 * The Dynamics 365 practices of the "Design Patterns" course. Plain C# 7 without NuGet packages, so they run on
 * Wandbox: each one carries a tiny stand-in for the parts of Microsoft.Xrm.Sdk it needs.
 *   npx tsx scripts/verify-course-practice.ts design-patterns
 */

const COLLECTIONS = "using System.Collections.Generic;";

/** A stand-in for Microsoft.Xrm.Sdk.Entity with the members the practices use, named as in the real SDK. */
const MINI_ENTITY = `// ----- A tiny stand-in for the Dataverse SDK (Microsoft.Xrm.Sdk) -----

class Entity
{
    public readonly string LogicalName;
    public readonly Dictionary<string, object> Attributes = new Dictionary<string, object>();

    public Entity(string logicalName) { LogicalName = logicalName; }

    public object this[string name]
    {
        get { return Attributes[name]; }
        set { Attributes[name] = value; }
    }

    public bool Contains(string name) { return Attributes.ContainsKey(name); }

    // As in the real SDK: a missing attribute or a null gives default(T)
    public T GetAttributeValue<T>(string name)
    {
        object value;
        return Attributes.TryGetValue(name, out value) && value != null ? (T)value : default(T);
    }
}`;

// ---------- A guarded, thin plug-in ----------

const pluginTypes = (normalizeBody: string, executeBody: string) => `${MINI_ENTITY}

class InvalidPluginExecutionException : Exception
{
    public InvalidPluginExecutionException(string message) : base(message) { }
}

interface ITracingService
{
    void Trace(string message);
}

class ConsoleTracing : ITracingService
{
    public void Trace(string message) { Console.WriteLine("  trace: " + message); }
}

static class PipelineStage
{
    public const int PreValidation = 10;
    public const int PreOperation = 20;
    public const int PostOperation = 40;
}

class PluginContext
{
    public string MessageName;
    public int Stage;
    public int Depth;
    public Entity Target;
}

// ----- Your team's code -----

// Template Method: the fixed plan every plug-in of the team follows
abstract class PluginBase
{
    public void Execute(PluginContext context, ITracingService tracing)
    {
        try
        {
            ExecuteCore(context, tracing);
        }
        catch (InvalidPluginExecutionException)
        {
            throw;   // a business error: the user sees this message
        }
        catch (Exception e)
        {
            tracing.Trace("Unexpected " + e.GetType().Name);
            throw new InvalidPluginExecutionException("Unexpected error, see the trace log");
        }
    }

    protected abstract void ExecuteCore(PluginContext context, ITracingService tracing);
}

// The business logic: no plug-in context, easy to unit-test on its own
static class PhoneNormalizer
{
    public static string Normalize(string raw)
    {
${normalizeBody}
    }
}

// Registered on Create and Update of contact, PreOperation stage
class ContactPhonePlugin : PluginBase
{
    protected override void ExecuteCore(PluginContext context, ITracingService tracing)
    {
${executeBody}
    }
}`;

const pluginMembers = `    static Entity Contact(string attribute, object value)
    {
        var contact = new Entity("contact");
        contact[attribute] = value;
        return contact;
    }

    static void Run(string title, string message, int stage, int depth, Entity target)
    {
        Console.WriteLine(title + ":");
        var context = new PluginContext { MessageName = message, Stage = stage, Depth = depth, Target = target };
        try
        {
            new ContactPhonePlugin().Execute(context, new ConsoleTracing());
            Console.WriteLine("  telephone1 = " + (target.Contains("telephone1") ? (target["telephone1"] ?? "null") : "(not in Target)"));
        }
        catch (InvalidPluginExecutionException e)
        {
            Console.WriteLine("  Blocked: " + e.Message);
        }
    }`;

const pluginMain = `        Run("Create with a formatted number", "Create", PipelineStage.PreOperation, 1, Contact("telephone1", "+38 (067) 123-45-67"));
        Run("Update with spaces", "Update", PipelineStage.PreOperation, 1, Contact("telephone1", " 067 123 45 67 "));
        Run("Update of the first name only", "Update", PipelineStage.PreOperation, 1, Contact("firstname", "Anna"));
        Run("Update made by another plug-in", "Update", PipelineStage.PreOperation, 2, Contact("telephone1", "067-123-45-67"));
        Run("Registered on the wrong stage", "Update", PipelineStage.PostOperation, 1, Contact("telephone1", "067-123-45-67"));
        Run("A short number", "Create", PipelineStage.PreOperation, 1, Contact("telephone1", "12-34"));
        Run("The number was cleared", "Update", PipelineStage.PreOperation, 1, Contact("telephone1", null));
        Run("A bug: a number instead of text", "Update", PipelineStage.PreOperation, 1, Contact("telephone1", 671234567));`;

const pluginUsings = `${COLLECTIONS}\nusing System.Text;`;

export const crmPluginPractice: SlideDef = {
  kind: "practice",
  slug: "crm-plugin-practice",
  title: { en: "Practice: A guarded, thin plug-in", uk: "Практика «Захищений тонкий плагін»" },
  language: "csharp",
  starter: PROGRAM_WITH(
    pluginTypes("        // Write your code here\n        throw new NotImplementedException();", "        // Write your code here: the guards first, then the work"),
    pluginMain,
    pluginUsings,
    pluginMembers,
  ),
  solution: PROGRAM_WITH(
    pluginTypes(
      `        if (string.IsNullOrWhiteSpace(raw)) return null;   // the user cleared the field

        var trimmed = raw.Trim();
        var digits = new StringBuilder();
        foreach (var c in trimmed)
            if (char.IsDigit(c)) digits.Append(c);

        if (digits.Length < 10)
            throw new InvalidPluginExecutionException("Phone number must have at least 10 digits");

        return (trimmed.StartsWith("+") ? "+" : "") + digits;`,
      `        var target = context.Target;
        if ((context.MessageName != "Create" && context.MessageName != "Update")
            || context.Stage != PipelineStage.PreOperation
            || target == null || target.LogicalName != "contact")
        {
            tracing.Trace("Skipped: wrong registration");
            return;
        }

        if (context.Depth > 1)
        {
            tracing.Trace("Skipped: depth " + context.Depth);
            return;
        }

        if (!target.Contains("telephone1"))
        {
            tracing.Trace("Skipped: telephone1 not changed");
            return;
        }

        // PreOperation: change the Target itself and the platform saves it. No extra Update call.
        target["telephone1"] = PhoneNormalizer.Normalize(target.GetAttributeValue<string>("telephone1"));`,
    ),
    pluginMain,
    pluginUsings,
    pluginMembers,
  ),
  expectedOutput: `Create with a formatted number:
  telephone1 = +380671234567
Update with spaces:
  telephone1 = 0671234567
Update of the first name only:
  trace: Skipped: telephone1 not changed
  telephone1 = (not in Target)
Update made by another plug-in:
  trace: Skipped: depth 2
  telephone1 = 067-123-45-67
Registered on the wrong stage:
  trace: Skipped: wrong registration
  telephone1 = 067-123-45-67
A short number:
  Blocked: Phone number must have at least 10 digits
The number was cleared:
  telephone1 = null
A bug: a number instead of text:
  trace: Unexpected InvalidCastException
  Blocked: Unexpected error, see the trace log
`,
  maxScore: 5,
};

// ---------- What really changed: Target and PreImage ----------

const changesTypes = (detectorBody: string) => `${MINI_ENTITY}

class OptionSetValue
{
    public readonly int Value;
    public OptionSetValue(int value) { Value = value; }
    public override bool Equals(object obj) { var other = obj as OptionSetValue; return other != null && other.Value == Value; }
    public override int GetHashCode() { return Value; }
}

class Money
{
    public readonly decimal Value;
    public Money(decimal value) { Value = value; }
    public override bool Equals(object obj) { var other = obj as Money; return other != null && other.Value == Value; }
    public override int GetHashCode() { return Value.GetHashCode(); }
}

class EntityReference
{
    public readonly string LogicalName;
    public readonly Guid Id;
    public EntityReference(string logicalName, Guid id) { LogicalName = logicalName; Id = id; }
    public override bool Equals(object obj)
    {
        var other = obj as EntityReference;
        return other != null && other.LogicalName == LogicalName && other.Id == Id;
    }
    public override int GetHashCode() { return Id.GetHashCode(); }
}

// ----- Your code -----

static class ChangeDetector
{
${detectorBody}
}`;

const changesMembers = `    static Entity Record(string logicalName, params object[] nameValuePairs)
    {
        var entity = new Entity(logicalName);
        for (int i = 0; i < nameValuePairs.Length; i += 2)
            entity[(string)nameValuePairs[i]] = nameValuePairs[i + 1];
        return entity;
    }

    static void Show(string title, Entity preImage, Entity target)
    {
        Console.WriteLine(title + ":");
        var changes = ChangeDetector.RealChanges(target, preImage);
        Console.WriteLine("  changed: " + (changes.Count == 0 ? "nothing" : string.Join(", ", changes)));

        // A rule that needs the whole record, not only the Target:
        // a credit limit over 6000 needs approval, except for Gold customers (type 3)
        var after = ChangeDetector.Merge(preImage, target);
        var limit = after.GetAttributeValue<Money>("creditlimit");
        var type = after.GetAttributeValue<OptionSetValue>("customertypecode");
        bool needsApproval = changes.Contains("creditlimit") && limit != null && limit.Value > 6000m && (type == null || type.Value != 3);
        Console.WriteLine("  needs approval: " + (needsApproval ? "yes" : "no"));
    }`;

const changesMain = `        var anna = new Guid("00000000-0000-0000-0000-00000000000a");
        var bohdan = new Guid("00000000-0000-0000-0000-00000000000b");

        // The record before the save. Its description is empty, so the pre-image has no such attribute at all.
        var pre = Record("account",
            "name", "Contoso",
            "creditlimit", new Money(5000m),
            "customertypecode", new OptionSetValue(1),
            "primarycontactid", new EntityReference("contact", anna),
            "numberofemployees", 50);

        Show("The form saved without edits", pre, Record("account",
            "name", "Contoso", "creditlimit", new Money(5000m), "customertypecode", new OptionSetValue(1),
            "primarycontactid", new EntityReference("contact", anna), "numberofemployees", 50));
        Show("Credit limit raised", pre, Record("account", "name", "Contoso", "creditlimit", new Money(7500m)));
        Show("An empty description sent", pre, Record("account", "description", ""));
        Show("A description written", pre, Record("account", "description", "Key account"));
        Show("New contact, Gold customer", pre, Record("account",
            "primarycontactid", new EntityReference("contact", bohdan), "customertypecode", new OptionSetValue(3), "numberofemployees", 50));
        Show("Employees cleared, limit raised", pre, Record("account", "numberofemployees", null, "creditlimit", new Money(9000m)));

        Console.WriteLine("Pre-image untouched: " + (pre.Contains("description") ? "no" : "yes")
            + ", credit limit " + pre.GetAttributeValue<Money>("creditlimit").Value);`;

export const crmChangesPractice: SlideDef = {
  kind: "practice",
  slug: "crm-changes-practice",
  title: { en: "Practice: What really changed? Target and PreImage", uk: "Практика «Що насправді змінилося? Target і PreImage»" },
  language: "csharp",
  starter: PROGRAM_WITH(
    changesTypes(`    // Names of the Target attributes whose values really differ from the pre-image, in alphabetical order
    public static List<string> RealChanges(Entity target, Entity preImage)
    {
        // Write your code here
        throw new NotImplementedException();
    }

    // The record as it will be after the save: the pre-image with the Target's values on top. Must not change preImage.
    public static Entity Merge(Entity preImage, Entity target)
    {
        // Write your code here
        throw new NotImplementedException();
    }`),
    changesMain,
    COLLECTIONS,
    changesMembers,
  ),
  solution: PROGRAM_WITH(
    changesTypes(`    // Names of the Target attributes whose values really differ from the pre-image, in alphabetical order
    public static List<string> RealChanges(Entity target, Entity preImage)
    {
        var changed = new List<string>();
        foreach (var pair in target.Attributes)
        {
            object before;
            preImage.Attributes.TryGetValue(pair.Key, out before);   // not in the pre-image means null
            if (!object.Equals(EmptyAsNull(before), EmptyAsNull(pair.Value)))
                changed.Add(pair.Key);
        }
        changed.Sort(StringComparer.Ordinal);
        return changed;
    }

    // The record as it will be after the save: the pre-image with the Target's values on top. Must not change preImage.
    public static Entity Merge(Entity preImage, Entity target)
    {
        var after = new Entity(preImage.LogicalName);
        foreach (var pair in preImage.Attributes) after[pair.Key] = pair.Value;
        foreach (var pair in target.Attributes) after[pair.Key] = pair.Value;
        return after;
    }

    // Dataverse stores an empty string as null, so "" and null are the same value
    private static object EmptyAsNull(object value)
    {
        var text = value as string;
        return text != null && text.Length == 0 ? null : value;
    }`),
    changesMain,
    COLLECTIONS,
    changesMembers,
  ),
  expectedOutput: `The form saved without edits:
  changed: nothing
  needs approval: no
Credit limit raised:
  changed: creditlimit
  needs approval: yes
An empty description sent:
  changed: nothing
  needs approval: no
A description written:
  changed: description
  needs approval: no
New contact, Gold customer:
  changed: customertypecode, primarycontactid
  needs approval: no
Employees cleared, limit raised:
  changed: creditlimit, numberofemployees
  needs approval: yes
Pre-image untouched: yes, credit limit 5000
`,
  maxScore: 5,
};

// ---------- Retry on service protection limits ----------

const retryTypes = (executeBody: string) => `// Dataverse answers "too many requests" and says how long to wait (service protection limits)
class ThrottledException : Exception
{
    public readonly TimeSpan RetryAfter;
    public ThrottledException(TimeSpan retryAfter) : base("Too many requests") { RetryAfter = retryAfter; }
}

// A temporary failure with no hint from the server: a timeout, a dropped connection
class TransientException : Exception
{
    public TransientException(string message) : base(message) { }
}

interface IDelay
{
    void Wait(TimeSpan time);
}

// Records the waits instead of sleeping, so the program runs instantly
class FakeDelay : IDelay
{
    public TimeSpan Total;

    public void Wait(TimeSpan time)
    {
        Console.WriteLine("  wait " + time.TotalSeconds + "s");
        Total += time;
    }
}

// Pretends to be IOrganizationService.Create: each call follows the next step of a script
class ScriptedCreate
{
    private readonly string[] script;
    private int calls;

    public ScriptedCreate(params string[] script) { this.script = script; }

    public string Run()
    {
        var step = script[calls++];
        Console.WriteLine("  call " + calls + ": " + step);
        if (step.StartsWith("throttled ")) throw new ThrottledException(TimeSpan.FromSeconds(int.Parse(step.Substring(10))));
        if (step == "timeout") throw new TransientException("The request timed out");
        if (step == "invalid") throw new InvalidOperationException("Account name is required");
        return "account created";
    }
}

// ----- Your code -----

class RetryPolicy
{
    private readonly IDelay delay;
    private readonly int maxAttempts;

    public RetryPolicy(IDelay delay, int maxAttempts)
    {
        this.delay = delay;
        this.maxAttempts = maxAttempts;
    }

    public T Execute<T>(Func<T> operation)
    {
${executeBody}
    }
}`;

const retryMembers = `    static void Try(string title, ScriptedCreate service)
    {
        Console.WriteLine(title + ":");
        var delay = new FakeDelay();
        var policy = new RetryPolicy(delay, 4);
        try
        {
            var result = policy.Execute(() => service.Run());
            Console.WriteLine("  result: " + result + " (waited " + delay.Total.TotalSeconds + "s)");
        }
        catch (Exception e)
        {
            Console.WriteLine("  failed: " + e.GetType().Name + ": " + e.Message + " (waited " + delay.Total.TotalSeconds + "s)");
        }
    }`;

const retryMain = `        Try("Works the first time", new ScriptedCreate("ok"));
        Try("Throttled once", new ScriptedCreate("throttled 5", "ok"));
        Try("Two timeouts", new ScriptedCreate("timeout", "timeout", "ok"));
        Try("Throttled, then a timeout", new ScriptedCreate("throttled 20", "timeout", "ok"));
        Try("The service is down", new ScriptedCreate("timeout", "timeout", "timeout", "timeout", "ok"));
        Try("A business error", new ScriptedCreate("invalid", "ok"));`;

export const crmRetryPractice: SlideDef = {
  kind: "practice",
  slug: "crm-retry-practice",
  title: { en: "Practice: Retry on service protection limits", uk: "Практика «Повтор при лімітах захисту сервісу»" },
  language: "csharp",
  starter: PROGRAM_WITH(retryTypes("        // Write your code here: now it gives up at the first failure\n        return operation();"), retryMain, "", retryMembers),
  solution: PROGRAM_WITH(
    retryTypes(`        for (int attempt = 1; ; attempt++)
        {
            try
            {
                return operation();
            }
            catch (ThrottledException e) when (attempt < maxAttempts)
            {
                delay.Wait(e.RetryAfter);   // the server said how long: wait exactly that
            }
            catch (TransientException) when (attempt < maxAttempts)
            {
                delay.Wait(TimeSpan.FromSeconds(Math.Pow(2, attempt - 1)));   // 1s, 2s, 4s, ...
            }
            // Any other exception, or the last attempt, falls through to the caller unchanged
        }`),
    retryMain,
    "",
    retryMembers,
  ),
  expectedOutput: `Works the first time:
  call 1: ok
  result: account created (waited 0s)
Throttled once:
  call 1: throttled 5
  wait 5s
  call 2: ok
  result: account created (waited 5s)
Two timeouts:
  call 1: timeout
  wait 1s
  call 2: timeout
  wait 2s
  call 3: ok
  result: account created (waited 3s)
Throttled, then a timeout:
  call 1: throttled 20
  wait 20s
  call 2: timeout
  wait 2s
  call 3: ok
  result: account created (waited 22s)
The service is down:
  call 1: timeout
  wait 1s
  call 2: timeout
  wait 2s
  call 3: timeout
  wait 4s
  call 4: timeout
  failed: TransientException: The request timed out (waited 7s)
A business error:
  call 1: invalid
  failed: InvalidOperationException: Account name is required (waited 0s)
`,
  maxScore: 5,
};
