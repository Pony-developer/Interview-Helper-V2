Write a Snowflake-style ID generator with `BigInt`. Layout of an ID (from the most significant bits): **41 bits** of milliseconds since the epoch `1704067200000` (2024-01-01), **10 bits** of machine id, **12 bits** of sequence.

`createGenerator(machine)` returns `next(now)`, where `now` is the current time in milliseconds (a number):

- If `now` is earlier than the timestamp of the previous ID, throw `new Error("clock moved backwards")`.
- If `now` equals the previous timestamp, increment the sequence. If it exceeds 4095, use the **next** millisecond (previous timestamp + 1) with sequence 0, as a real generator would after waiting.
- Otherwise (a new millisecond) start the sequence at 0.
- Return `((timestamp − epoch) << 22n) | (machine << 12n) | sequence` as a `BigInt`.

`decode(id)` returns `{ timestamp, machine, sequence }` as numbers, with the epoch added back to the timestamp.

## Expected output

```text
132633958809628672 ts=1735689600000 machine=7 seq=0
132633958809628673 ts=1735689600000 machine=7 seq=1
132633958813822976 ts=1735689600001 machine=7 seq=0
increasing: true
after 4097 ids in one ms: ts=1735689600006 machine=7 seq=0
error: clock moved backwards
```
