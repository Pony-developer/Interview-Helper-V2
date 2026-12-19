More questions that .NET candidates get asked, with short model answers. Only questions the earlier modules don't cover are here. OOP and SOLID, value and reference types, boxing, strings, `const` vs `readonly`, generic variance, `GetHashCode`, finalizers, `throw` vs `throw ex`, the GC generations, isolation levels, `lock`, `using`, LINQ, async/await, REST, Docker, microservices, brokers, indexes and JOINs are already covered in the Junior, Middle and Senior modules. What's left is a few C# and CLR details, the operating system and the network, PostgreSQL locks, testing, teamwork, infrastructure and two coding tasks. Try to answer each one out loud before reading the answer, then check yourself in the quizzes after this slide: each question here has one matching quiz question.

## C# and the CLR

**1. What's the difference between `ref`, `out` and `in` parameters?**
All three pass the variable itself, not a copy. The difference is who must assign it:
- `ref`: the caller must assign the variable before the call. The method may read it and assign a new value.
- `out`: the caller doesn't have to assign it. The method must assign it before it returns, and can't read it before that. Typical use is the `TryParse(string, out int value)` pattern.
- `in`: the caller must assign it, and the method can only read it. It saves copying a large struct.
At the IL level all three are managed pointers, so you can't overload two methods that differ only in `ref` vs `out`. None of them is allowed in `async` methods or iterators.

**2. Why doesn't `struct Node { int Value; Node Next; }` compile, while the same `class` does? And what does `if (order.Date == null)` do when `Date` is a `DateTime`?**
A struct is stored inline, so its size is the sum of its fields. A field of its own type would make the size infinite, and the compiler reports a cycle in the struct layout (CS0523). `Node? Next` doesn't help either, because `Nullable<Node>` is inline too. A class field is only a reference of fixed size, so a linked node must be a class (or hold an index into an array).
`DateTime` is a struct, so it can never be `null`. The comparison compiles through the lifted `==` operator, the compiler warns that it is always `false`, and the branch never runs. To store "no date", use `DateTime?`.

**3. Both `Base` and `Derived` have static field initializers, a static constructor, instance field initializers and an instance constructor. In what order do they run on the first `new Derived()`?**
1. `Derived` static fields, then the `Derived` static constructor.
2. `Derived` instance field initializers.
3. The call to the base constructor reaches `Base` for the first time: `Base` static fields, then the `Base` static constructor.
4. `Base` instance field initializers, then the `Base` constructor body.
5. The `Derived` constructor body.
C# runs field initializers before the base constructor call (Java does it the other way round). Static constructors run once per type, so a second `new Derived()` repeats only steps 2, 4 and 5.

**4. Can you declare a delegate outside a class, directly in a namespace? Why?**
Yes. `delegate int GetValue();` declares a new type: the compiler turns it into a sealed class derived from `System.MulticastDelegate`, with `Invoke`, `BeginInvoke` and `EndInvoke` methods. Types can live directly in a namespace or be nested in another type, so a delegate can too. An event, on the other hand, is a member, so it must be declared inside a class or struct.

**5. A lambda passed to `ThreadPool.QueueUserWorkItem` prints two locals of the enclosing method, `pass1` and `pass2`, but `WaitCallback` takes only one parameter. How do the locals get there?**
Through a closure. The compiler generates a hidden class (a "display class", e.g. `<>c__DisplayClass0_0`) and turns `pass1` and `pass2` into its fields. The method creates one instance of the class at the start and works with those fields instead of the locals. The lambda becomes an instance method of that class, and the delegate's `Target` is that instance. The `obj` parameter of the callback isn't involved. Consequences:
- Captured value types now live on the heap.
- The closure keeps the captured objects alive as long as the delegate lives.
- A lambda that captures nothing is cached in a static field and allocates nothing per call.

**6. What does `int a = -5; Console.WriteLine(~a);` print, and why?**
`4`. `~` is the bitwise complement: it flips every bit. Integers are stored in two's complement, where `-x` equals `~x + 1`, so `~x` equals `-x - 1`. For `a = -5` that gives `5 - 1 = 4`. In bits, `-5` is `…11111011`, and flipping it gives `…00000100`, which is 4.

**7. Every heap object starts with an object header (holding the sync block index) and a type object pointer. The type object it points to has the same two fields. Where does the type object's own type object pointer point?**
To the type object of `System.Type` (at run time, `System.RuntimeType`), because every type object is an instance of that type. The `System.Type` type object points to itself, which closes the chain. `obj.GetType()` simply returns what the pointer of `obj` points to, which is why it can't be overridden and is cheap. The object header is used by `lock` (`Monitor`, through the sync block) and keeps the default hash code of the object. This is the model from the CLR books. In CoreCLR the pointer leads to a native `MethodTable`, and the `RuntimeType` object is created for it on demand, but the answer to the question is the same.

**8. What were application domains, and what replaced them in .NET Core and .NET 5+?**
In .NET Framework an AppDomain was an isolation unit inside one process. It had its own loaded assemblies, configuration and security settings. You could unload a whole domain together with the assemblies loaded into it, which plugin hosts and IIS used, and objects crossed domain borders only by marshalling. Modern .NET has exactly one AppDomain per process, and `AppDomain.CreateDomain` throws `PlatformNotSupportedException`. The replacements:
- `AssemblyLoadContext` (with `isCollectible: true`) loads and unloads plugin assemblies.
- Separate processes or containers provide isolation and security boundaries.

**9. Why is calling `GC.Collect()` usually a bad idea, and when does it make sense?**
The GC tunes itself: it collects Gen 0 when its budget runs out and adapts to the allocation rate. A forced full collection is expensive and blocks your threads. It also promotes everything still alive to an older generation, so short-lived objects end up living longer, and it disturbs the GC's own heuristics. It makes sense:
- in tests and benchmarks that measure memory or check finalizers (`GC.Collect(); GC.WaitForPendingFinalizers(); GC.Collect();`);
- right after a one-off event that freed a lot of long-lived memory, at a moment when a pause doesn't matter (a big document is closed, a large startup cache is dropped);
- to compact the LOH once (`GCSettings.LargeObjectHeapCompactionMode = GCLargeObjectHeapCompactionMode.CompactOnce;`, then `GC.Collect()`).
In a server request path it is almost always wrong.

## Systems, networks and databases

**10. What's the difference between a process and a thread?**
A process is a running program with its own virtual address space, handles and security context. It contains at least one thread. Processes are isolated: one crashing doesn't corrupt another, but creating them is expensive and they talk through IPC (pipes, sockets, shared memory). A thread is a unit of execution inside a process. It has its own stack and registers but shares the process's memory with the other threads. That makes threads cheaper to create and quick to share data, but shared data needs synchronization. In .NET an unhandled exception on any thread ends the whole process.

**11. What is a zombie process, and why can it show up in a Docker container?**
On Linux, a process that has exited stays in the process table until its parent reads its exit status with `wait()`. Until then it is a zombie: it uses no memory or CPU, but it keeps its PID. `kill -9` can't remove it, because it is already dead. The parent has to reap it, or the parent has to exit, after which `init` (PID 1) adopts and reaps it. In a container your app is often PID 1. If it starts child processes (shell scripts, `Process.Start`) and never reaps them, zombies pile up until PIDs run out. PID 1 also gets no default signal handlers, so `SIGTERM` is ignored unless the app handles it. Fixes: `docker run --init` (a tiny init such as tini), or always wait for the child processes you start.

**12. How does IP routing work?**
Every host and router has a routing table that maps destination prefixes (e.g. `10.1.0.0/16`) to a next hop or an interface. For each packet the router picks the route with the longest matching prefix. If nothing matches, it uses the default route (`0.0.0.0/0`), which leads to the default gateway. Each router forwards the packet one hop and decrements its TTL, and when the TTL reaches 0 the packet is dropped. That is how `traceroute`/`tracert` discovers the path. Routes are configured statically or learned through routing protocols: OSPF inside one network, BGP between the networks of the internet (autonomous systems). You can see the table with `ip route` or `route print`.

**13. REST vs GraphQL: how do they differ, and when would you choose each?**
REST exposes many resource URLs and uses HTTP verbs and status codes. The server decides the shape of each response. It is simple, HTTP caching and CDNs work out of the box, and every endpoint can be secured and monitored separately. Its weak spots are over-fetching and under-fetching: a screen may need several round trips. GraphQL exposes one endpoint (usually `POST /graphql`) and a typed schema. The client asks for exactly the fields it needs, nested data included, in one request. It also has mutations and subscriptions. The costs:
- HTTP caching is harder.
- Errors often come back with status 200.
- Resolvers easily cause N+1 queries (batch them with DataLoader).
- You need limits on query depth and complexity.
Choose REST for public and service-to-service APIs and simple CRUD. Choose GraphQL for rich clients and BFFs that combine many sources. In .NET, the usual GraphQL server is Hot Chocolate.

**14. Which lock modes does PostgreSQL have?**
Table-level locks, from weakest to strongest:
- `ACCESS SHARE`: `SELECT`.
- `ROW SHARE`: `SELECT … FOR UPDATE/SHARE`.
- `ROW EXCLUSIVE`: `INSERT`, `UPDATE`, `DELETE`.
- `SHARE UPDATE EXCLUSIVE`: `VACUUM`, `ANALYZE`, `CREATE INDEX CONCURRENTLY`.
- `SHARE`: `CREATE INDEX`.
- `SHARE ROW EXCLUSIVE` and `EXCLUSIVE`: rare.
- `ACCESS EXCLUSIVE`: `DROP`, `TRUNCATE`, most `ALTER TABLE`, `VACUUM FULL`. It conflicts with everything, even `SELECT`.

Thanks to MVCC, ordinary reads (`ACCESS SHARE`) and writes (`ROW EXCLUSIVE`) don't block each other. Row-level locks are `FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE` and `FOR KEY SHARE`. A plain `UPDATE` takes a row lock automatically. There are also advisory locks (`pg_advisory_lock`), whose meaning your application decides. A classic incident: an `ALTER TABLE` waits for `ACCESS EXCLUSIVE` behind a long transaction, and every new `SELECT` queues behind it. Set `lock_timeout` for migrations.

## Testing, process and teamwork

**15. Apart from unit, integration and end-to-end tests, which types of testing do you know?**
- **Functional** testing checks what the system does. **Non-functional** testing checks how well it does it: performance, security, usability, reliability.
- **Smoke testing** is a quick check that a new build starts and its main paths work, so deeper testing is worth running.
- **Regression testing** re-runs existing tests after a change, so features that used to work still work. This is the main reason to automate tests.
- **Acceptance testing** (UAT) is done by users or the product owner against the requirements.
- **Load testing** checks the expected traffic, **stress testing** goes beyond the limits to see how the system fails, and **soak testing** runs a long time to find leaks. In .NET, NBomber or k6 can generate the load.
- Testing can also be **black-box** (by the specification) or **white-box** (by the code).

**16. Which test design techniques do you know?**
- **Equivalence partitioning**: split the inputs into classes that the code treats the same way, and test one value from each class.
- **Boundary value analysis**: bugs live at the edges, so for "age 18–65" test 17, 18, 65 and 66.
- **Decision tables**: test combinations of conditions and the expected outcome of each.
- **State transition testing**: check allowed and forbidden moves between states, for example an order going from created to paid to shipped.
- **Pairwise testing**: cover every pair of parameter values instead of every combination.
- **Error guessing**: rely on experience: nulls, empty lists, time zones, concurrency.

In xUnit these turn into `[Theory]` tests with `[InlineData]` rows, one per class or boundary.

**17. What is Git, and which commands do you use every day?**
Git is a distributed version control system: every clone has the full history. Everyday commands:
- `clone`, `status`, `add` (stage changes), `commit`, `log`, `diff`.
- `switch` / `checkout` and `branch` to work with branches. `stash` puts unfinished work aside.
- `fetch` downloads remote commits without touching your branch. `pull` is `fetch` plus a merge (or a rebase with `--rebase`). `push` publishes your commits.
- `merge` joins histories with a merge commit. `rebase` replays your commits on top of another branch for a linear history. Never rebase commits others already have.
- `revert` creates a new commit that undoes an old one, which is safe on shared branches. `reset` moves the branch pointer and rewrites history, so use it only for local work.

**18. What is the software development life cycle (SDLC), and which models do you know?**
The SDLC is the path of software from idea to retirement: requirements and analysis, design, implementation, testing, deployment, then maintenance. The models differ in how they go through these phases:
- **Waterfall** goes through them once, in order. It is predictable, but changes come late and are expensive.
- The **V-model** pairs each phase with its own testing level.
- **Iterative and incremental** models deliver the product in parts.
- **Agile** models work in short cycles with feedback: **Scrum** has sprints, roles and ceremonies, **Kanban** has a continuous flow with WIP limits.
- **DevOps** adds automated CI/CD and operations to the cycle.
Be ready to say which model your team used and how a task moved through it.

**19. Tell us about a conflict in your team. How did you resolve it?**
Pick a real disagreement about work, such as an architecture choice, a code review or a deadline, not a personal quarrel. Tell it with STAR: Situation, Task, Action, Result. Show that you:
- listened and restated the other side's view;
- moved the argument to facts (data, a quick prototype, agreed criteria);
- looked for a compromise, or escalated in time to someone who could decide;
- once a decision was made, committed to it, even if it wasn't yours.
Finish with the result and what you'd do the same way or differently next time. Don't blame people, and don't claim you never have conflicts.

## Infrastructure

**20. Describe the architecture of Kubernetes.**
A **control plane** manages a set of **worker nodes**.

The control plane:
- `kube-apiserver` is the only entry point, used by `kubectl` and by every other component.
- `etcd` is the key-value store holding the cluster state.
- `kube-scheduler` picks a node for each new pod.
- `kube-controller-manager` runs the reconcile loops: for example, a Deployment controller creates a ReplicaSet, and the ReplicaSet controller keeps N pods running.

Each node runs:
- `kubelet`, which starts the node's pods through the container runtime (containerd) and reports their health;
- `kube-proxy`, which implements Service networking.

You describe the desired state in YAML:
- a **Pod** (one or more containers sharing a network and volumes);
- a **Deployment** (replicas and rolling updates);
- a **Service** (a stable address and load balancing);
- an **Ingress** (HTTP routing from outside);
- **ConfigMap** and **Secret** objects.

The controllers keep bringing the actual state to the desired one. For an ASP.NET Core app, map liveness and readiness probes to health-check endpoints, and let the app stop cleanly on `SIGTERM`.

**21. What is Terraform, and how does it work?**
Terraform is an infrastructure-as-code tool: you describe resources (networks, databases, Kubernetes clusters) declaratively in HCL files, and Terraform creates and updates them through **providers** (`azurerm`, `aws`, `kubernetes`…). The workflow:
1. `terraform init` downloads the providers.
2. `terraform plan` shows the difference between the code and reality.
3. `terraform apply` makes the changes.
4. `terraform destroy` removes everything.

Terraform keeps a **state file** that maps the code to real resource IDs. Store it remotely (an Azure Storage account or S3) with locking, so two people can't apply at once, and never edit it by hand. Reusable parts go into **modules**. Alternatives: Bicep (Azure only), Pulumi (infrastructure in C#) and OpenTofu (an open-source fork of Terraform).

**22. What is Prometheus, and why do you need monitoring?**
Monitoring tells you that something is wrong before users do, and shows trends for capacity planning and SLOs. Prometheus is a time-series database that **pulls** (scrapes) metrics over HTTP from each service's `/metrics` endpoint at a fixed interval. Its metric types are:
- **counter**: only grows, e.g. total requests;
- **gauge**: goes up and down, e.g. queue length or memory;
- **histogram**: counts values in buckets, e.g. request duration, so you can compute percentiles;
- **summary**: like a histogram, but the percentiles are computed by the client.
Labels add dimensions, but keep their cardinality low: never a user id. You query with PromQL, e.g. `rate(http_requests_total[5m])`. Alertmanager sends the alerts, and Grafana draws the dashboards. Short-lived jobs push to a Pushgateway instead. In .NET, expose metrics through the OpenTelemetry Prometheus exporter or the `prometheus-net` library. A common rule of thumb for services is RED: rate, errors and duration.

## Coding tasks

**23. `Rand2()` returns 0 or 1 with equal probability. Write `Rand3()` that returns 0, 1 or 2 with equal probability.**
Two calls give two bits, so `2 * Rand2() + Rand2()` is uniform over 0–3. Reject 3 and try again:
```csharp
int Rand3()
{
    while (true)
    {
        int r = 2 * Rand2() + Rand2(); // 0, 1, 2, 3 — each with probability 1/4
        if (r < 3) return r;            // 0, 1, 2 stay equally likely
    }
}
```
A round succeeds with probability 3/4, so on average it takes 4/3 rounds, or 8/3 calls to `Rand2`. `Rand2() + Rand2()` is the classic wrong answer: it returns 1 half of the time. `r % 3` over 0–3 is wrong too, because 0 comes up twice as often. The method is called **rejection sampling**.

**24. Reverse a singly linked list.**
Walk the list once and turn every `Next` pointer back:
```csharp
Node? Reverse(Node? head)
{
    Node? prev = null;
    while (head != null)
    {
        var next = head.Next; // remember the rest
        head.Next = prev;      // turn the pointer around
        prev = head;
        head = next;
    }
    return prev;               // the old tail is the new head
}
```
It takes O(n) time and O(1) extra memory. A recursive version is shorter but uses O(n) stack and can overflow on a long list. Check the edge cases out loud: an empty list, one node, two nodes.
