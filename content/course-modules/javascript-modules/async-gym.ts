import type { ModuleDef } from "../types";
import { jsPractice, L, lecture } from "./shared";

export const asyncGymModule: ModuleDef = {
  slug: "async-gym",
  title: L("Practice gym: async code", "Тренажер: асинхронний код"),
  slides: [
    lecture("async-recipes", L("Recipes for async tasks", "Рецепти асинхронних задач")),
    jsPractice({
      slug: "rate-limiter",
      title: L("Practice: A rate limiter", "Практика: Обмежувач частоти"),
      starter: `function createLimiter(limit, windowMs, now) {
  return {
    allow: (key) => true,
    size: () => 0,
  };
}

let time = 0;
const limiter = createLimiter(2, 100, () => time);
const at = (t, key) => {
  time = t;
  console.log(\`\${t} \${key}:\`, limiter.allow(key));
};
at(0, "ann");
at(10, "ann");
at(20, "ann");
at(20, "bob");
at(99, "ann");
at(100, "ann");
at(105, "ann");
at(110, "ann");
console.log("stored:", limiter.size());
for (let t = 1000; t < 5000; t += 10) {
  time = t;
  limiter.allow("ann");
}
console.log("stored:", limiter.size() <= 3);
`,
      solution: `function createLimiter(limit, windowMs, now) {
  const calls = new Map();
  return {
    allow(key) {
      const time = now();
      const recent = (calls.get(key) ?? []).filter((t) => time - t < windowMs);
      const allowed = recent.length < limit;
      if (allowed) recent.push(time);
      calls.set(key, recent);
      return allowed;
    },
    size: () => [...calls.values()].reduce((sum, list) => sum + list.length, 0),
  };
}

let time = 0;
const limiter = createLimiter(2, 100, () => time);
const at = (t, key) => {
  time = t;
  console.log(\`\${t} \${key}:\`, limiter.allow(key));
};
at(0, "ann");
at(10, "ann");
at(20, "ann");
at(20, "bob");
at(99, "ann");
at(100, "ann");
at(105, "ann");
at(110, "ann");
console.log("stored:", limiter.size());
for (let t = 1000; t < 5000; t += 10) {
  time = t;
  limiter.allow("ann");
}
console.log("stored:", limiter.size() <= 3);
`,
      expectedOutput: "0 ann: true\n10 ann: true\n20 ann: false\n20 bob: true\n99 ann: false\n100 ann: true\n105 ann: false\n110 ann: true\nstored: 3\nstored: true\n",
    }),
    jsPractice({
      slug: "batcher",
      title: L("Practice: Collect requests into one", "Практика: Зберіть запити в один"),
      starter: `function createBatcher(loadMany) {
  return async (id) => (await loadMany([id]))[id];
}

const db = { 1: "Ann", 2: "Bob", 3: "Eva" };
let broken = false;
const load = createBatcher(async (ids) => {
  console.log("request for", ids);
  if (broken) throw new Error("database is down");
  return Object.fromEntries(ids.filter((id) => db[id]).map((id) => [id, db[id]]));
});

console.log(await Promise.all([load(1), load(2), load(1), load(3)]));
console.log(await load(2));
const results = await Promise.allSettled([load(1), load(99)]);
console.log(results.map((r) => r.value ?? r.reason.message));
broken = true;
const failed = await Promise.allSettled([load(1), load(2)]);
console.log(failed.map((r) => r.reason?.message));
`,
      solution: `function createBatcher(loadMany) {
  let batch = null;

  async function flush() {
    const waiting = batch;
    batch = null;
    try {
      const values = await loadMany([...waiting.keys()]);
      for (const [id, entry] of waiting) {
        if (Object.hasOwn(values, id)) entry.resolve(values[id]);
        else entry.reject(new Error(\`No result for \${id}\`));
      }
    } catch (error) {
      for (const entry of waiting.values()) entry.reject(error);
    }
  }

  return (id) => {
    if (!batch) {
      batch = new Map();
      queueMicrotask(flush);
    }
    if (!batch.has(id)) {
      const entry = {};
      entry.promise = new Promise((resolve, reject) => Object.assign(entry, { resolve, reject }));
      batch.set(id, entry);
    }
    return batch.get(id).promise;
  };
}

const db = { 1: "Ann", 2: "Bob", 3: "Eva" };
let broken = false;
const load = createBatcher(async (ids) => {
  console.log("request for", ids);
  if (broken) throw new Error("database is down");
  return Object.fromEntries(ids.filter((id) => db[id]).map((id) => [id, db[id]]));
});

console.log(await Promise.all([load(1), load(2), load(1), load(3)]));
console.log(await load(2));
const results = await Promise.allSettled([load(1), load(99)]);
console.log(results.map((r) => r.value ?? r.reason.message));
broken = true;
const failed = await Promise.allSettled([load(1), load(2)]);
console.log(failed.map((r) => r.reason?.message));
`,
      expectedOutput: "request for [ 1, 2, 3 ]\n[ 'Ann', 'Bob', 'Ann', 'Eva' ]\nrequest for [ 2 ]\nBob\nrequest for [ 1, 99 ]\n[ 'Ann', 'No result for 99' ]\nrequest for [ 1, 2 ]\n[ 'database is down', 'database is down' ]\n",
    }),
    jsPractice({
      slug: "priority-jobs",
      title: L("Practice: A queue with priorities", "Практика: Черга з пріоритетами"),
      starter: `class JobQueue {
  constructor(limit) {
    this.limit = limit;
  }
  add(fn, priority = 0) {
    return fn();
  }
  pause() {}
  resume() {}
  async idle() {}
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const job = (name, ms = 5) => async () => {
  console.log("start", name);
  await wait(ms);
  if (name === "bad") throw new Error("bad job");
  return name;
};

const queue = new JobQueue(1);
queue.add(job("first"));
queue.add(job("low"), 1);
queue.add(job("high"), 5);
queue.add(job("high-2"), 5);
const bad = queue.add(job("bad"), 9).catch((e) => e.message);
await queue.idle();
console.log("idle,", await bad);

queue.pause();
const later = queue.add(job("paused"));
await wait(20);
console.log("still paused");
queue.resume();
console.log(await later);
await queue.idle();

const two = new JobQueue(2);
let running = 0, peak = 0;
for (let i = 0; i < 5; i++) two.add(async () => {
  peak = Math.max(peak, ++running);
  await wait(3);
  running--;
});
await two.idle();
console.log("peak", peak, "left", running);
`,
      solution: `class JobQueue {
  #waiting = [];
  #running = 0;
  #paused = false;
  #idleCallbacks = [];

  constructor(limit) {
    this.limit = limit;
  }

  add(fn, priority = 0) {
    return new Promise((resolve, reject) => {
      const job = { fn, priority, resolve, reject };
      const at = this.#waiting.findIndex((j) => j.priority < priority);
      if (at === -1) this.#waiting.push(job);
      else this.#waiting.splice(at, 0, job);
      this.#next();
    });
  }

  #next() {
    while (!this.#paused && this.#running < this.limit && this.#waiting.length > 0) {
      this.#run(this.#waiting.shift());
    }
    if (this.#running === 0 && this.#waiting.length === 0) {
      for (const done of this.#idleCallbacks.splice(0)) done();
    }
  }

  async #run({ fn, resolve, reject }) {
    this.#running++;
    try {
      resolve(await fn());
    } catch (error) {
      reject(error);
    } finally {
      this.#running--;
      this.#next();
    }
  }

  pause() {
    this.#paused = true;
  }

  resume() {
    this.#paused = false;
    this.#next();
  }

  idle() {
    if (this.#running === 0 && this.#waiting.length === 0) return Promise.resolve();
    return new Promise((resolve) => this.#idleCallbacks.push(resolve));
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const job = (name, ms = 5) => async () => {
  console.log("start", name);
  await wait(ms);
  if (name === "bad") throw new Error("bad job");
  return name;
};

const queue = new JobQueue(1);
queue.add(job("first"));
queue.add(job("low"), 1);
queue.add(job("high"), 5);
queue.add(job("high-2"), 5);
const bad = queue.add(job("bad"), 9).catch((e) => e.message);
await queue.idle();
console.log("idle,", await bad);

queue.pause();
const later = queue.add(job("paused"));
await wait(20);
console.log("still paused");
queue.resume();
console.log(await later);
await queue.idle();

const two = new JobQueue(2);
let running = 0, peak = 0;
for (let i = 0; i < 5; i++) two.add(async () => {
  peak = Math.max(peak, ++running);
  await wait(3);
  running--;
});
await two.idle();
console.log("peak", peak, "left", running);
`,
      expectedOutput: "start first\nstart bad\nstart high\nstart high-2\nstart low\nidle, bad job\nstill paused\nstart paused\npaused\npeak 2 left 0\n",
    }),
    jsPractice({
      slug: "async-cache",
      title: L("Practice: A cache that renews itself", "Практика: Кеш, що оновлюється сам"),
      starter: `function cachedAsync(load, ttl, now) {
  return (key) => load(key);
}

let time = 0;
let calls = 0;
let online = true;
const get = cachedAsync(
  async (key) => {
    calls++;
    await new Promise((r) => setTimeout(r, 5));
    if (!online) throw new Error("offline");
    return \`\${key}@\${time}\`;
  },
  100,
  () => time,
);

console.log(await Promise.all([get("a"), get("a"), get("b")]), "calls:", calls);
time = 99;
console.log(await get("a"), "calls:", calls);
time = 100;
console.log(await get("a"), "calls:", calls);
online = false;
time = 500;
console.log(await get("a"), "calls:", calls);
await get("new").catch((e) => console.log(e.message));
online = true;
console.log(await get("new"), await get("a"), "calls:", calls);
`,
      solution: `function cachedAsync(load, ttl, now) {
  const values = new Map();
  const inFlight = new Map();

  async function refresh(key) {
    try {
      const value = await load(key);
      values.set(key, { value, at: now() });
      return value;
    } catch (error) {
      if (values.has(key)) return values.get(key).value;
      throw error;
    } finally {
      inFlight.delete(key);
    }
  }

  return async (key) => {
    const entry = values.get(key);
    if (entry && now() - entry.at < ttl) return entry.value;
    if (!inFlight.has(key)) inFlight.set(key, refresh(key));
    return inFlight.get(key);
  };
}

let time = 0;
let calls = 0;
let online = true;
const get = cachedAsync(
  async (key) => {
    calls++;
    await new Promise((r) => setTimeout(r, 5));
    if (!online) throw new Error("offline");
    return \`\${key}@\${time}\`;
  },
  100,
  () => time,
);

console.log(await Promise.all([get("a"), get("a"), get("b")]), "calls:", calls);
time = 99;
console.log(await get("a"), "calls:", calls);
time = 100;
console.log(await get("a"), "calls:", calls);
online = false;
time = 500;
console.log(await get("a"), "calls:", calls);
await get("new").catch((e) => console.log(e.message));
online = true;
console.log(await get("new"), await get("a"), "calls:", calls);
`,
      expectedOutput: "[ 'a@0', 'a@0', 'b@0' ] calls: 2\na@0 calls: 2\na@100 calls: 3\na@100 calls: 4\noffline\nnew@500 a@500 calls: 7\n",
    }),
    jsPractice({
      slug: "latest-only",
      title: L("Practice: Only the last answer counts", "Практика: Важлива лише остання відповідь"),
      starter: `const latest = (fn) => fn;
const abortable = (fn) => fn;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const search = latest(async (query) => {
  await wait(query.length === 1 ? 30 : 5);
  if (query === "x") throw new Error("old error");
  return \`results for \${query}\`;
});
console.log(await Promise.all([search("c"), search("ca")]));
console.log(await Promise.allSettled([search("x"), search("ok")]));
console.log(await search("alone"));

let finished = 0;
const load = abortable(async (id, signal) => {
  for (let i = 0; i < 4; i++) {
    await wait(3);
    signal?.throwIfAborted();
  }
  finished++;
  if (id === "bad") throw new Error("server error");
  return \`page \${id}\`;
});
console.log(await Promise.all([load(1), load(2), load(3)]), "finished:", finished);
await load("bad").catch((e) => console.log(e.message));
`,
      solution: `function latest(fn) {
  let current = 0;
  return async (...args) => {
    const id = ++current;
    try {
      const result = await fn(...args);
      return id === current ? result : undefined;
    } catch (error) {
      if (id !== current) return undefined;
      throw error;
    }
  };
}

function abortable(fn) {
  let controller = null;
  return async (...args) => {
    controller?.abort();
    const mine = new AbortController();
    controller = mine;
    try {
      return await fn(...args, mine.signal);
    } catch (error) {
      if (mine.signal.aborted) return undefined;
      throw error;
    }
  };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const search = latest(async (query) => {
  await wait(query.length === 1 ? 30 : 5);
  if (query === "x") throw new Error("old error");
  return \`results for \${query}\`;
});
console.log(await Promise.all([search("c"), search("ca")]));
console.log(await Promise.allSettled([search("x"), search("ok")]));
console.log(await search("alone"));

let finished = 0;
const load = abortable(async (id, signal) => {
  for (let i = 0; i < 4; i++) {
    await wait(3);
    signal?.throwIfAborted();
  }
  finished++;
  if (id === "bad") throw new Error("server error");
  return \`page \${id}\`;
});
console.log(await Promise.all([load(1), load(2), load(3)]), "finished:", finished);
await load("bad").catch((e) => console.log(e.message));
`,
      expectedOutput: "[ undefined, 'results for ca' ]\n[\n  { status: 'fulfilled', value: undefined },\n  { status: 'fulfilled', value: 'results for ok' }\n]\nresults for alone\n[ undefined, undefined, 'page 3' ] finished: 1\nserver error\n",
    }),
    jsPractice({
      slug: "event-waiter",
      title: L("Practice: Wait for an event", "Практика: Чекаємо на подію"),
      starter: `function once(emitter, name, { timeout, filter } = {}) {
  return Promise.resolve();
}

async function* stream(emitter, name) {}

const listeners = new Map();
const emitter = {
  on: (name, fn) => listeners.set(name, [...(listeners.get(name) ?? []), fn]),
  off: (name, fn) => listeners.set(name, (listeners.get(name) ?? []).filter((f) => f !== fn)),
  emit: (name, value) => (listeners.get(name) ?? []).forEach((fn) => fn(value)),
};
const count = (name) => (listeners.get(name) ?? []).length;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

setTimeout(() => [1, 2, 30, 40].forEach((n) => emitter.emit("price", n)), 5);
console.log(await once(emitter, "price", { filter: (n) => n > 10 }), count("price"));
await once(emitter, "never", { timeout: 10 }).catch((e) => console.log(e.message, count("never")));

setTimeout(() => {
  emitter.emit("msg", "one");
  emitter.emit("msg", "two");
  setTimeout(() => emitter.emit("msg", "stop"), 20);
}, 5);
for await (const text of stream(emitter, "msg")) {
  console.log("got", text);
  if (text === "stop") break;
  await wait(8);
}
console.log("listeners left:", count("msg"));
`,
      solution: `function once(emitter, name, { timeout, filter = () => true } = {}) {
  return new Promise((resolve, reject) => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      emitter.off(name, handler);
    };
    function handler(value) {
      if (!filter(value)) return;
      finish();
      resolve(value);
    }
    emitter.on(name, handler);
    if (timeout !== undefined) {
      timer = setTimeout(() => {
        finish();
        reject(new Error("timeout"));
      }, timeout);
    }
  });
}

async function* stream(emitter, name) {
  const queue = [];
  let wake = null;
  const handler = (value) => {
    queue.push(value);
    wake?.();
  };
  emitter.on(name, handler);
  try {
    while (true) {
      while (queue.length > 0) yield queue.shift();
      await new Promise((resolve) => (wake = resolve));
    }
  } finally {
    emitter.off(name, handler);
  }
}

const listeners = new Map();
const emitter = {
  on: (name, fn) => listeners.set(name, [...(listeners.get(name) ?? []), fn]),
  off: (name, fn) => listeners.set(name, (listeners.get(name) ?? []).filter((f) => f !== fn)),
  emit: (name, value) => (listeners.get(name) ?? []).forEach((fn) => fn(value)),
};
const count = (name) => (listeners.get(name) ?? []).length;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

setTimeout(() => [1, 2, 30, 40].forEach((n) => emitter.emit("price", n)), 5);
console.log(await once(emitter, "price", { filter: (n) => n > 10 }), count("price"));
await once(emitter, "never", { timeout: 10 }).catch((e) => console.log(e.message, count("never")));

setTimeout(() => {
  emitter.emit("msg", "one");
  emitter.emit("msg", "two");
  setTimeout(() => emitter.emit("msg", "stop"), 20);
}, 5);
for await (const text of stream(emitter, "msg")) {
  console.log("got", text);
  if (text === "stop") break;
  await wait(8);
}
console.log("listeners left:", count("msg"));
`,
      expectedOutput: "30 0\ntimeout 0\ngot one\ngot two\ngot stop\nlisteners left: 0\n",
    }),
  ],
};
