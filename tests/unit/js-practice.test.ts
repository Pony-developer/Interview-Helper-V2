/**
 * The JavaScript practice runner (src/lib/runner/js.ts) and every JavaScript practice of the courses:
 * the reference solution must print exactly `expectedOutput`, and the starter code must not.
 * Regenerate outputs with
 *   npx tsx scripts/verify-js-practice.ts --write
 */
import { afterEach, describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { loadCourseModules } from "@/lib/content/course-loader";
import { runJs, type JsRunResult } from "@/lib/runner/js";

const normalize = (s: string) =>
  s
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+(\n|$)/g, "$1")
    .replace(/[ \t\n]+$/, "");

/** Vitest reports rejections itself, so its listeners step aside while a practice runs. */
async function run(code: string): Promise<JsRunResult> {
  const own = process.listeners("unhandledRejection");
  process.removeAllListeners("unhandledRejection");
  try {
    return await runJs(code, (listener) => {
      process.on("unhandledRejection", listener);
      return () => process.off("unhandledRejection", listener);
    });
  } finally {
    for (const l of own) process.on("unhandledRejection", l);
  }
}

const printed = async (code: string) => {
  const result = await run(code);
  return result.status === "ok" ? result.output.trimEnd() : result;
};

/** A starter may pollute the shared prototype on purpose (the safe-merge task); a browser worker is fresh every time. */
afterEach(() => {
  for (const key of Object.keys(Object.prototype)) delete (Object.prototype as Record<string, unknown>)[key];
});

describe("runJs", () => {
  it("prints values the way Node does", async () => {
    expect(await printed("console.log('a', 1, -0, 10n, null, undefined, true)")).toBe("a 1 -0 10n null undefined true");
    expect(await printed("console.log([1, 'a', { x: [] }], new Map([['k', 1]]), new Set())")).toBe(
      "[ 1, 'a', { x: [] } ] Map(1) { 'k' => 1 } Set(0) {}",
    );
    expect(await printed("class A { #p = 1; x = 2 } console.log(new A(), A, () => 1, [, 1])")).toBe(
      "A { x: 2 } [class A] [Function (anonymous)] [ <1 empty item>, 1 ]",
    );
    expect(await printed("const o = {}; o.o = o; console.log(o, new Error('boom'))")).toBe("{ o: [Circular] } Error: boom");
    expect(await printed("console.log('%s is %d', 'Ann', 30, 'ok')")).toBe("Ann is 30 ok");
  });

  it("waits for timers and microtasks, in order", async () => {
    expect(
      await printed("setTimeout(() => console.log(3)); Promise.resolve().then(() => console.log(2)); console.log(1);"),
    ).toBe("1\n2\n3");
    expect(await printed("await new Promise((r) => setTimeout(r, 5)); console.log('top-level await')")).toBe("top-level await");
    expect(await printed("let n = 0; const t = setInterval(() => { console.log(++n); if (n === 2) clearInterval(t); }, 1)")).toBe("1\n2");
  });

  it("reports errors and keeps what was printed before", { timeout: 15_000 }, async () => {
    expect(await run("console.log(1); null.x")).toMatchObject({ status: "ok", output: "1\n", error: expect.stringContaining("TypeError") });
    expect(await run("setTimeout(() => { throw new RangeError('late') })")).toMatchObject({ error: "RangeError: late" });
    expect(await run("Promise.reject(new Error('lost'))")).toMatchObject({ error: "Error: lost" });
    expect(await run("await new Promise(() => {})")).toMatchObject({ error: expect.stringContaining("never settles") });
    expect(await run("let x = ;")).toMatchObject({ status: "syntax-error" });
    expect(await run("console.log(1); setInterval(() => {}, 5)")).toMatchObject({ output: "1\n", error: expect.stringContaining("never stopped") });
  });

  it("is strict and hides the network", async () => {
    expect(await printed("console.log(this, typeof fetch, typeof require)")).toBe("undefined undefined undefined");
    expect(await run("undeclared = 1")).toMatchObject({ error: expect.stringContaining("ReferenceError") });
  });
});

describe("JavaScript practices of the courses", () => {
  const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
    modules.flatMap((m) =>
      m.slides.flatMap((s) => (s.kind === "practice" && s.language === "javascript" ? [{ name: `${course}/${s.slug}`, slide: s }] : [])),
    ),
  );

  it("are many", () => expect(practices.length).toBeGreaterThan(70));

  it.each(practices)("$name: the solution passes and the starter doesn't", { timeout: 15_000 }, async ({ slide }) => {
    const solved = await run(slide.solution);
    expect(solved).toMatchObject({ status: "ok", error: null });
    expect(normalize((solved as { output: string }).output)).toBe(normalize(slide.expectedOutput));

    const starter = await run(slide.starter);
    expect(starter.status === "ok" && starter.error === null && normalize(starter.output) === normalize(slide.expectedOutput)).toBe(false);
  });

  it("show the expected output in the task text", () => {
    const course = loadCourseModules().courses.find((c) => c.course === "javascript")!;
    for (const slide of course.modules.flatMap((m) => m.slides)) {
      if (slide.kind !== "practice") continue;
      for (const body of [slide.body.en, slide.body.uk]) expect(body, slide.slug).toContain(slide.expectedOutput.trimEnd());
    }
  });
});
