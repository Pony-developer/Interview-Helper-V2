## Tests run JavaScript

Vitest, Jest with `ts-jest` in its fast "isolated" mode, `tsx` and Node's type stripping all remove the types and run the JavaScript that's left. They don't type-check. A green test suite therefore says nothing about type errors, and a red `tsc` says nothing about behaviour. CI needs both:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  }
}
```

Type-check the test files too (include them in `tsconfig`). A test that calls a function with the wrong arguments is a broken test, even if it passes.

## Typed test data

Factories with `Partial` overrides keep test data short and in step with the real types:

```ts
function makeContact(overrides: Partial<Contact> = {}): Contact {
  return { id: "C-1", firstName: "Ann", lastName: "Lee", email: "ann@contoso.com", ...overrides };
}

it("hides contacts without email", () => {
  const list = [makeContact(), makeContact({ id: "C-2", email: undefined })];
  expect(withEmail(list)).toHaveLength(1);
});
```

When `Contact` gains a required property, the factory stops compiling in one place instead of fifty tests breaking.

## Typed mocks

A bare `vi.fn()` accepts anything and returns `any`. Give it the signature it replaces:

```ts
import { vi, expect, it } from "vitest";

const fetchContact = vi.fn<(id: string) => Promise<Contact>>();
fetchContact.mockResolvedValue(makeContact());
fetchContact.mockResolvedValue({ id: 1 }); // error: not a Contact

const service = new ContactService(fetchContact); // checked against the constructor
await service.load("C-1");
expect(fetchContact).toHaveBeenCalledWith("C-1");
```

`vi.mocked(fn)` (Jest: `jest.mocked`) gives the mock type to a module function that `vi.mock` replaced. Avoid `as any` in tests: a mock that no longer fits the real API should fail to compile, because that's exactly the drift tests exist to catch.

Dependencies passed in as parameters (`new ContactService(fetchContact)`) are much easier to mock than modules imported deep inside the code. Typing pushes you towards that design anyway.

## Testing the types themselves

Libraries, shared utilities and anything with clever generics deserve tests of their types: the inferred result, and the calls that must **not** compile.

```ts
import { expectTypeOf, test } from "vitest";

test("getPath infers the value type", () => {
  expectTypeOf(getPath(settings, "grid.pageSize")).toEqualTypeOf<number>();
  expectTypeOf(getPath(settings, "theme")).toEqualTypeOf<Settings["theme"]>();

  // @ts-expect-error: unknown path
  getPath(settings, "grid.size");
});
```

`expectTypeOf` does nothing at run time; the checker verifies it, either through your normal `tsc` run or with `vitest --typecheck`. The `@ts-expect-error` line is a negative test: if someone loosens the type so the bad call compiles, the now-unused directive becomes the error. Standalone tools do the same: `tsd` for packages, and `expect-type`, the library behind `expectTypeOf`.

## What to test where

| Question | Tool |
| --- | --- |
| Does it behave correctly? | unit tests (Vitest, Jest) |
| Is it used correctly everywhere? | `tsc --noEmit` |
| Do my generic types infer what I promise? | type tests (`expectTypeOf`, `@ts-expect-error`) |
| Is the external data what I assumed? | run-time validation, tested with bad inputs |

Don't write unit tests for what the compiler already guarantees ("throws if `id` isn't a string" in a fully typed codebase); spend them on logic and on the borders where types end.
