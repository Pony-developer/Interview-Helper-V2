/**
 * The checker of config practices (src/lib/config-check) and every config practice of the courses:
 * the reference solution passes the whole checklist, the starter doesn't.
 */
import { describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { checkConfigPractice, parseSpec, resolvePath, runConfigChecks, type ConfigFormat, type Rule } from "@/lib/config-check";

const run = (format: ConfigFormat, code: string, ...rules: Rule[]) =>
  runConfigChecks({ file: "f", format, checks: [{ id: "c", label: { en: "c", uk: "c" }, rules }] }, code);
const passes = (format: ConfigFormat, code: string, ...rules: Rule[]) => {
  const r = run(format, code, ...rules);
  return r.ok && r.passed;
};

describe("resolvePath", () => {
  const root = {
    spec: { containers: [{ name: "web", image: "a" }, { name: "log", image: "b" }] },
    on: ["push", "pull_request"],
    env: { A: 1, B: null },
    "x.y/z": 5,
  };

  it("walks keys, indexes, filters and every item of a list", () => {
    expect(resolvePath(root, "spec.containers[0].image")).toEqual(["a"]);
    expect(resolvePath(root, "spec.containers[name=log].image")).toEqual(["b"]);
    expect(resolvePath(root, "spec.containers.image")).toEqual(["a", "b"]);
    expect(resolvePath(root, "spec.*.name")).toEqual(["web", "log"]);
    expect(resolvePath(root, '["x.y/z"]')).toEqual([5]);
    expect(resolvePath(root, "spec.nope.image")).toEqual([]);
    expect(resolvePath(root, "constructor.name")).toEqual([]);
  });

  it("hides the difference between YAML spellings", () => {
    expect(resolvePath(root, "on.@names")).toEqual(["push", "pull_request"]);
    expect(resolvePath({ on: "push" }, "on.@names")).toEqual(["push"]);
    expect(resolvePath({ on: { push: null } }, "on.@names")).toEqual(["push"]);
    expect(resolvePath(root, "env.@env")).toEqual(["A=1", "B="]);
    expect(resolvePath({ env: ["A=1"] }, "env.@env")).toEqual(["A=1"]);
  });
});

describe("YAML checks", () => {
  const two = "kind: Service\nmetadata:\n  name: a\nport: 80\n---\nkind: Service\nmetadata:\n  name: b\nport: 81\n";

  it("picks documents by kind and name", () => {
    expect(passes("yaml", two, { doc: "Service/b", path: "port", eq: 81 })).toBe(true);
    expect(passes("yaml", two, { doc: "Service/a", path: "port", eq: 81 })).toBe(false);
    expect(passes("yaml", two, { doc: "Ingress", path: "port", exists: false })).toBe(false);
  });

  it("keeps the GitHub Actions key `on` a string and treats `{}` as a value", () => {
    expect(passes("yaml", "on:\n  push:\n", { path: "on.@names", eq: "push" })).toBe(true);
    expect(passes("yaml", "a:\n  podSelector: {}\n", { path: "a.podSelector" })).toBe(true);
  });

  it("compares numbers, limits and negatives", () => {
    expect(passes("yaml", "n: 12", { path: "n", min: 10, max: 20 })).toBe(true);
    expect(passes("yaml", "n: 9", { path: "n", min: 10 })).toBe(false);
    expect(passes("yaml", "t: web", { path: "t", not: "NodePort" })).toBe(true);
    expect(passes("yaml", "x: 1", { path: "t", not: "NodePort" })).toBe(true);
    expect(passes("yaml", "l: [web, api]", { path: "l.*", every: "^web$" })).toBe(false);
  });

  it("reports syntax errors with a line instead of a checklist", () => {
    const r = run("yaml", "a: 1\na: 2\n", { path: "a" });
    expect(r).toMatchObject({ ok: false, line: 2 });
    expect(run("yaml", "a:\n\t- b\n", { path: "a" }).ok).toBe(false);
    expect(run("yaml", "", { path: "a" })).toMatchObject({ ok: true, passed: false });
  });
});

describe("text checks", () => {
  it("ignores comments, joins continuations and collapses spaces", () => {
    const docker = "# RUN secret\nFROM  node:22\nRUN apt-get update \\\n    && apt-get install -y curl\n";
    expect(passes("dockerfile", docker, { has: "^RUN apt-get update && apt-get install -y curl$" })).toBe(true);
    expect(passes("dockerfile", docker, { not: "secret" })).toBe(true);
    expect(passes("shell", "#!/usr/bin/env bash\necho 1 # two\n", { has: "^#!/usr/bin/env bash$" }, { not: "two" })).toBe(true);
  });

  it("checks order and Dockerfile stages", () => {
    const docker = "FROM sdk AS build\nCOPY a .\nRUN b\nFROM run\nUSER app\n";
    expect(passes("dockerfile", docker, { order: ["^COPY a", "^RUN b"] })).toBe(true);
    expect(passes("dockerfile", docker, { order: ["^RUN b", "^COPY a"] })).toBe(false);
    expect(passes("dockerfile", docker, { in: "final", has: "^USER app$", not: "COPY" })).toBe(true);
    expect(passes("dockerfile", docker, { in: "first", has: "^USER app$" })).toBe(false);
  });

  it("looks inside a block", () => {
    const tf = 'variable "a" {\n  type = string\n}\nvariable "b" {\n  default = 1\n}\n';
    expect(passes("hcl", tf, { in: '^variable "a" \\{', has: "type = string", not: "default" })).toBe(true);
    expect(passes("hcl", tf, { in: '^variable "c" \\{', not: "default" })).toBe(false);
  });

  it("rejects files that can't be what they claim", () => {
    expect(run("dockerfile", "FROM a\nHELLO b\n", { has: "x" })).toMatchObject({ ok: false, error: expect.stringContaining("HELLO") });
    expect(run("dockerfile", "RUN a\n", { has: "x" }).ok).toBe(false);
    expect(run("nginx", "server {\n", { has: "x" }).ok).toBe(false);
  });
});

describe("parseSpec", () => {
  it("rejects anything that isn't a checklist", () => {
    for (const bad of ["", "nope", "{}", '{"file":"a","format":"cobol","checks":[]}', '{"file":"a","format":"yaml","checks":[{"id":"x"}]}'])
      expect(parseSpec(bad), bad).toBeNull();
  });
});

describe("config practices", () => {
  const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
    modules.flatMap((m) => m.slides).flatMap((s) => (s.kind === "practice" && s.language === "config" ? [{ course, slide: s }] : [])),
  );

  it("exist", () => {
    expect(practices.length).toBeGreaterThan(20);
  });

  it.each(practices.map((p) => [`${p.course}/${p.slide.slug}`, p.slide] as const))("%s: the solution passes and the starter doesn't", (_, slide) => {
    expect(checkConfigPractice(slide.setup ?? "", slide.solution, slide.starter, slide.expectedOutput)).toEqual([]);
  });
});
