## The idea

A type is a promise about which values can exist. The more impossible combinations it rules out, the fewer `if` checks, defensive defaults and "this should never happen" bugs you'll have. The slogan is *make illegal states unrepresentable*.

## Replace flags with a union

A shape that grew one flag at a time:

```ts
type Upload = {
  uploading: boolean;
  progress?: number;
  fileUrl?: string;
  error?: string;
};
```

Nothing stops `{ uploading: false, fileUrl: "...", error: "..." }`, and every reader has to guess which combinations are real. List the states instead:

```ts
type Upload =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "done"; fileUrl: string }
  | { status: "failed"; error: string };

function label(u: Upload): string {
  switch (u.status) {
    case "idle": return "Choose a file";
    case "uploading": return `${u.progress}%`;     // progress exists only here
    case "done": return u.fileUrl;
    case "failed": return `Error: ${u.error}`;
  }
}
```

Each state carries exactly the data that makes sense in it, and an exhaustive `switch` breaks the build when someone adds a fifth state.

## Typed transitions

The same idea covers the *moves* between states. A map from state to allowed next states, checked with `satisfies`, documents the workflow and lets the compiler check every transition:

```ts
type Status = "draft" | "submitted" | "approved" | "rejected";

const transitions = {
  draft: ["submitted"],
  submitted: ["approved", "rejected"],
  approved: [],
  rejected: ["draft"],
} as const satisfies Record<Status, readonly Status[]>;

type Next<S extends Status> = (typeof transitions)[S][number];

function move<S extends Status>(from: S, to: Next<S>) { /* ... */ }
move("draft", "submitted");  // ok
move("draft", "approved");   // error
```

`satisfies` checks that every status is listed and every target is a real status, while `as const` keeps the exact lists for `Next<S>`.

## Branded primitives

`string` says nothing about *which* string. When mixing two IDs would be a bug, brand them:

```ts
type AccountId = string & { readonly __brand: "AccountId" };
type ContactId = string & { readonly __brand: "ContactId" };

declare function loadContact(id: ContactId): Promise<Contact>;
loadContact(accountId); // error: AccountId is not ContactId
```

Create branded values only in one place (a parser or a factory that validates), so the brand means "checked".

## Builders that track what's set

A generic parameter can remember which steps have happened, so a call that would fail at run time doesn't compile:

```ts
class QueryBuilder<HasTable extends boolean = false> {
  declare private readonly hasTable: HasTable; // type only: makes <false> and <true> differ
  private parts: string[] = [];
  from(table: string): QueryBuilder<true> {
    this.parts.push(`from ${table}`);
    return this as unknown as QueryBuilder<true>;
  }
  build(this: QueryBuilder<true>): string {
    return this.parts.join(" ");
  }
}

new QueryBuilder().build();               // error: 'this' needs QueryBuilder<true>
new QueryBuilder().from("account").build(); // ok
```

## Don't overdo it

Each of these techniques costs readability. Use them where a mistake is likely and expensive: money, permissions, workflow states, IDs that cross service boundaries. For a local helper, a plain `string` and a unit test are fine. And remember that the types only protect code that TypeScript compiled: data arriving from an API, a form or `localStorage` still needs validating at the border.
