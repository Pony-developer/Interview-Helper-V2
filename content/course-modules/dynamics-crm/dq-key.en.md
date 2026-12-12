Make `emailaddress1` of `contact` an **alternate key**, so that no email can be used twice. Try it first: `key add contact emailaddress1` fails, because **Olena Kowal** (`c0a00000-0000-4000-8000-000000000009`) has the same email as Olena Koval.

Clean up first. Olena Kowal must not be deleted: she has history.
