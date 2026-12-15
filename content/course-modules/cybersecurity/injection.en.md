An **injection** happens when data crosses into a language (SQL, OData, FetchXML, HTML, JavaScript, a shell) and is read as code. The attacker's text stops being a value and becomes part of the query.

## The classic: SQL

```csharp
// Vulnerable: the value becomes part of the SQL text
var sql = "SELECT * FROM Customers WHERE Name = '" + name + "'";
// name = "x' OR '1'='1" returns every customer

// Safe: the value travels separately as a parameter
using var cmd = new SqlCommand("SELECT * FROM Customers WHERE Name = @name", conn);
cmd.Parameters.AddWithValue("@name", name);
```

You rarely write SQL against Dataverse, but you do in integrations: a staging database, the Dataverse TDS endpoint, an ERP. Parameters, always.

## OData in the Web API

Form scripts and integrations build queries such as `accounts?$filter=name eq 'Contoso'`. A quote in the value ends the literal:

```js
// name = "x' or statecode eq 1 or name eq 'y"
const url = "/api/data/v9.2/accounts?$filter=name eq '" + name + "'"; // vulnerable
```

The rules of OData literals:

- inside a string literal, a single quote is written as **two** quotes: `O'Brien` → `'O''Brien'`;
- numbers, GUIDs and dates have no quotes, so **validate** them: a number must be a number, a GUID must match the GUID pattern;
- column names and operators can't be escaped, so take them from an **allow-list**, never from input;
- after building the filter, encode the whole query value for the URL with `encodeURIComponent`.

Dataverse still checks the user's privileges on every row, so an OData injection rarely reads data the user couldn't read anyway. But it breaks the logic of your code: a duplicate check that always finds "no duplicates", an "only my records" query that returns more, a custom page that shows the wrong data.

## FetchXML

FetchXML is XML, so a value with `"`, `<` or `&` breaks out of the attribute:

```csharp
// Vulnerable
var fetch = $"<fetch><entity name='contact'><filter><condition attribute='lastname' operator='eq' value='{lastName}' /></filter></entity></fetch>";

// Safe: escape the value for XML…
var safe = System.Security.SecurityElement.Escape(lastName);
// …or don't build XML at all
var query = new QueryExpression("contact") { ColumnSet = new ColumnSet("fullname") };
query.Criteria.AddCondition("lastname", ConditionOperator.Equal, lastName);
```

In plug-ins this matters more than in the browser: a plug-in may run with a service that has more privileges than the caller.

## Other injections you'll meet

- **HTML and JavaScript (XSS)**: the next module.
- **Liquid templates** in Power Pages: user values printed without the `escape` filter.
- **Formula and CSV injection**: a value like `=HYPERLINK(...)` exported to Excel runs as a formula. Prefix cells that start with `=`, `+`, `-` or `@` with a `'`.
- **Command injection**: an Azure Function that passes input to a shell. Avoid shells; pass arguments as an array.
- **Regular expression denial of service (ReDoS)**: a user-supplied pattern, or a pattern with nested quantifiers like `(a+)+$`, that takes exponential time. In plug-ins, pass a timeout to `Regex`.

## The two rules

1. **Validate input** as it enters: type, length, format, allow-list. Reject what doesn't fit.
2. **Encode or parameterise output** for the exact language it goes into. Validation never replaces this: a perfectly valid name like `O'Brien` still breaks a query.
