Write a comparator for `sort`: `compareVersions(a, b)` returns a negative number, `0` or a positive number.

- parts are compared as **numbers**: `1.10` is newer than `1.9`;
- missing parts are zeros: `2.0` equals `2.0.0`;
- a version with a tag after `-` (`3.0.0-beta`) is **older** than the same version without it;
- two tags are compared as strings.

**What the interviewer looks at:** string comparison gives `"1.10" < "1.9"`, and this is the trap of the task.

Expected output:

```text
1
0
-1
0.9 < 1.2.9-rc < 1.2.9 < 1.2.10 < 1.10
```
