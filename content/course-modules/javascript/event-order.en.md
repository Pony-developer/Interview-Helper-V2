Change **only the way the functions are scheduled** (synchronously, as a microtask, as a task) so that the letters are printed in alphabetical order. Don't move the lines and don't rename the letters.

## Expected output

```text
A: sync
B: sync
C: microtask
D: microtask
E: task
F: microtask inside the task E
G: last task
```
