/**
 * getSelectionContext against an API stand-in with the two limits of the hosted one: at most 1000 rows
 * per response, and no URLs over 16 KB. A popular skill (C#) has more tasks than either allows at once.
 */
import { createClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SKILL = "10000000-0000-4000-8000-000000000001";
const OTHER = "10000000-0000-4000-8000-000000000002";
const id = (n: number) => `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const TASKS = Array.from({ length: 1315 }, (_, i) => ({
  id: id(i), slug: `t-${i}`, kind: "quiz", complexity: 2, est_seconds: 60,
  task_skills: [{ skill_id: SKILL, weight: 1 }, { skill_id: OTHER, weight: 0.5 }], matched: [{ skill_id: SKILL }],
}));
const attempt = (task_id: string) => ({ task_id, status: "passed", attempts: 1, last_score: 1, last_attempt_at: "2026-12-01T00:00:00Z" });
const TABLES: Record<string, unknown[]> = {
  skills: [{ id: SKILL, slug: "csharp", name: "C#", codeable: true, has_content: true }],
  tasks: TASKS,
  user_task_progress: [attempt(id(1200)), attempt("30000000-0000-4000-8000-000000000000")],
};

const requests: URL[] = [];
let failing: string | null = null;
const api: typeof fetch = async (input) => {
  const url = new URL(String(input instanceof Request ? input.url : input));
  requests.push(url);
  const table = url.pathname.split("/").pop()!;
  if (url.href.length > 16_000 || table === failing) return new Response(JSON.stringify({ message: "refused" }), { status: 400 });
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 1000), 1000);
  return new Response(JSON.stringify(TABLES[table].slice(offset, offset + limit)), { status: 200, headers: { "Content-Type": "application/json" } });
};

vi.mock("@/lib/jobs/fetch-job-page", () => ({ fetchJobPage: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const client = createClient("https://db.example.test", "test-key", { global: { fetch: api }, auth: { persistSession: false, autoRefreshToken: false } });
    client.auth.getClaims = (async () => ({ data: { claims: { sub: "user-1" } }, error: null })) as unknown as typeof client.auth.getClaims;
    return client;
  },
}));
const { getSelectionContext } = await import("@/app/actions/interview");

beforeEach(() => {
  requests.length = 0;
  failing = null;
});

describe("getSelectionContext", () => {
  it("loads every task of a skill with more than 1000 tasks", async () => {
    const ctx = await getSelectionContext(["csharp"]);
    if (!ctx.ok) throw new Error(ctx.error);
    expect(ctx.tasks).toHaveLength(TASKS.length);
    expect(ctx.tasks[0].skills).toEqual([{ skillId: SKILL, weight: 1 }, { skillId: OTHER, weight: 0.5 }]);
    // Only progress on the offered tasks, including one from the second page.
    expect(ctx.progress.map((p) => p.taskId)).toEqual([id(1200)]);

    const tasks = requests.filter((u) => u.pathname.endsWith("/tasks"));
    expect(tasks).toHaveLength(2);
    expect(tasks[0].searchParams.get("matched.skill_id")).toBe(`in.(${SKILL})`);
    expect(tasks[0].searchParams.get("published")).toBe("eq.true");
  });

  it("reports a server error when a page fails, instead of a partial catalogue", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    failing = "tasks";
    expect(await getSelectionContext(["csharp"])).toEqual({ ok: false, error: "server" });
  });
});
