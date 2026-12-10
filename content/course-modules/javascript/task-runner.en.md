A build tool runs tasks that depend on each other. Write `runTasks(tasks)`, where `tasks` is an object "name → `{ deps, run }`":

- a task starts as soon as all its dependencies are done, and independent tasks run **in parallel**;
- `run` gets an object with the results of its dependencies;
- returns a promise of an object with all the results;
- before starting anything, check the graph: an unknown dependency throws `Error("Unknown task: x")`, a cycle throws `Error("Cycle: a -> b -> a")`.

## Expected output

```text
start css {}
start types {}
done types
start js { types: 'types!' }
done js
done css
start page { css: 'css!', js: 'js!' }
done page
css,js,page,types page!
Unknown task: ghost
Cycle: a -> b -> c -> a
```
