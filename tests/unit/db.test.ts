/**
 * Runs the real migration + generated seed in PGlite (Postgres in WASM) with a minimal
 * stand-in for Supabase's auth schema and roles, then exercises RLS and the RPCs.
 * Requires `npm run seed:build` to have produced supabase/seed.sql.
 */
import { PGlite } from "@electric-sql/pglite";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { databasesModules } from "@content/course-modules/databases";
import { courses as courseCatalog } from "@content/courses";

const USER_A = "00000000-0000-4000-8000-00000000000a";
const USER_B = "00000000-0000-4000-8000-00000000000b";

const SUPABASE_STUB = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
-- Like newer hosted Supabase projects: no default table grants for anon/authenticated,
-- so the migrations must grant every privilege the app relies on.
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
create schema auth;
create table auth.users (
  id uuid primary key,
  email text,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
`;

let db: PGlite;

async function asUser<T>(userId: string | null, fn: () => Promise<T>) {
  await db.exec(userId ? `set role authenticated; set request.jwt.claim.sub = '${userId}';` : `set role anon; set request.jwt.claim.sub = '';`);
  try {
    return await fn();
  } finally {
    await db.exec("reset role; reset request.jwt.claim.sub;");
  }
}

const seedPath = path.resolve("supabase/seed.sql");

describe.skipIf(!existsSync(seedPath))("database schema, RLS and RPCs", () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(SUPABASE_STUB);
    const dir = path.resolve("supabase/migrations");
    for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(path.join(dir, file), "utf8"));
    await db.exec(readFileSync(seedPath, "utf8"));
    // Ada signs up first, so she is the one the make-first-user-admin snippet promotes.
    await db.exec(`insert into auth.users (id, email, raw_user_meta_data, created_at) values
      ('${USER_A}', 'ada@example.test', '{"full_name":"Ada"}', '2026-01-01T00:00:00Z'),
      ('${USER_B}', 'bob@example.test', '{"full_name":"Bob"}', '2026-02-01T00:00:00Z');`);
  }, 60_000);

  afterAll(async () => db?.close());

  it("creates profiles for new users", async () => {
    const { rows } = await db.query<{ display_name: string }>("select display_name from public.profiles order by display_name");
    expect(rows.map((r) => r.display_name)).toEqual(["Ada", "Bob"]);
  });

  it("exposes the catalogue to anonymous users but hides solutions", async () => {
    await asUser(null, async () => {
      const skills = await db.query<{ n: number }>("select count(*)::int as n from public.skills");
      expect(skills.rows[0].n).toBeGreaterThan(100);
      const tasks = await db.query<{ n: number }>("select count(*)::int as n from public.tasks");
      expect(tasks.rows[0].n).toBeGreaterThan(0);
      await expect(db.query("select * from private.task_solutions")).rejects.toThrow(/permission denied/);
      await expect(db.query("insert into public.skills (slug, name, category) values ('x','x','x')")).rejects.toThrow();
    });
  });

  it("publishes every authored course and hides drafts, with their modules and slides, from visitors", async () => {
    await db.exec(`insert into public.courses (slug, title, summary, published) values ('draft-course', '{"en":"Draft"}', '{"en":"Draft"}', false);
      insert into public.course_modules (course_id, slug, title) select id, 'draft-module', '{"en":"Draft"}' from public.courses where slug = 'draft-course';
      insert into public.course_slides (course_id, module_id, slug, kind, title) select course_id, id, 'draft-slide', 'lecture', '{"en":"Draft"}' from public.course_modules where slug = 'draft-module';`);
    const drafts = async () =>
      (await db.query<{ n: number }>(`select (select count(*) from public.course_modules where slug = 'draft-module')::int
        + (select count(*) from public.course_slides where slug = 'draft-slide')::int as n`)).rows[0].n;
    try {
      await asUser(null, async () => {
        const { rows } = await db.query<{ slug: string; topics: unknown[] }>(
          "select slug, topics from public.courses order by sort_order",
        );
        expect(rows.map((r) => r.slug).sort()).toEqual(courseCatalog.map((c) => c.slug).sort());
        expect(rows.every((r) => Array.isArray(r.topics) && r.topics.length > 0)).toBe(true);
        await expect(db.query("insert into public.courses (slug, title, summary) values ('x', '{}', '{}')")).rejects.toThrow();
        expect(await drafts()).toBe(0);
      });
      await asUser(USER_B, async () => expect(await drafts()).toBe(0));
      await db.exec(`update public.profiles set role = 'admin' where id = '${USER_A}'`);
      await asUser(USER_A, async () => expect(await drafts()).toBe(2));
    } finally {
      await db.exec(`update public.profiles set role = 'user' where id = '${USER_A}'; delete from public.courses where slug = 'draft-course';`);
    }
  });

  describe("course player", () => {
    const slideId = async (slug: string) =>
      (await db.query<{ id: string }>(`select id from public.course_slides where slug = $1`, [slug])).rows[0].id;

    it("seeds the C# modules and slides, and keeps answers private", async () => {
      await asUser(null, async () => {
        const modules = await db.query<{ slug: string }>(
          "select m.slug from public.course_modules m join public.courses c on c.id = m.course_id where c.slug = 'csharp' order by m.sort_order",
        );
        // The seed is generated from content/, so the authored course is what the database should hold.
        const authored = courseModules.csharp.map((m) => m.slug);
        expect(authored).toContain("first-steps");
        expect(modules.rows.map((r) => r.slug)).toEqual(authored);
        const quiz = await db.query<{ quiz: { questions: Record<string, unknown>[] } }>(
          "select quiz from public.course_slides where slug = 'terminology'",
        );
        expect(quiz.rows[0].quiz.questions).toHaveLength(5);
        expect(JSON.stringify(quiz.rows[0].quiz)).not.toContain("correct");
        await expect(db.query("select * from private.course_slide_keys")).rejects.toThrow(/permission denied/);
        await expect(db.query("select * from public.course_progress")).rejects.toThrow(/permission denied/);
      });
    });

    it("seeds the PostgreSQL practices with their setup script and grades their output", async () => {
      const slide = databasesModules.flatMap((m) => m.slides).find((s) => s.slug === "first-query");
      if (slide?.kind !== "practice") throw new Error("first-query practice not found");
      const id = (
        await db.query<{ id: string }>(
          "select s.id from public.course_slides s join public.courses c on c.id = s.course_id where c.slug = 'databases' and s.slug = 'first-query'",
        )
      ).rows[0].id;
      const result = await asUser(null, async () => {
        const practice = (await db.query<{ practice: { language: string; setup: string; starter: string } }>(
          "select practice from public.course_slides where id = $1",
          [id],
        )).rows[0].practice;
        expect(practice.language).toBe("sql");
        expect(practice.setup).toContain("CREATE TABLE categories");
        expect(JSON.stringify(practice)).not.toContain(slide.solution.trim());
        return {
          right: (await db.query<{ r: { passed: boolean } }>("select public.course_submit_practice($1, '', $2) as r", [id, slide.expectedOutput])).rows[0].r,
          wrong: (await db.query<{ r: { passed: boolean } }>("select public.course_submit_practice($1, '', 'nope') as r", [id])).rows[0].r,
        };
      });
      expect(result.right.passed).toBe(true);
      expect(result.wrong.passed).toBe(false);
    });

    it("grades quizzes for anonymous visitors without saving anything", async () => {
      const id = await slideId("terminology");
      const result = await asUser(null, async () =>
        (
          await db.query<{ r: { score: number; max: number; saved: boolean; results: Record<string, boolean> } }>(
            "select public.course_submit_quiz($1, $2::jsonb) as r",
            [id, JSON.stringify({ main: ["a"], keywords: ["a", "b", "d"], write: ["b"] })],
          )
        ).rows[0].r,
      );
      expect(result).toMatchObject({ score: 2, max: 5, saved: false });
      expect(result.results).toMatchObject({ main: true, keywords: true, write: false, compiler: false });
      const saved = await db.query<{ n: number }>("select count(*)::int as n from public.course_progress where slide_id = $1", [id]);
      expect(saved.rows[0].n).toBe(0);
    });

    it("saves the best quiz score, practice results and lecture views for signed-in users", async () => {
      const quiz = await slideId("terminology");
      const practice = await slideId("first-step");
      const lecture = await slideId("hello-world");
      const allCorrect = { main: ["a"], compiler: ["a"], keywords: ["d", "b", "a"], write: ["a"], "compile-error": ["a"] };

      await asUser(USER_A, async () => {
        await db.query("select public.course_submit_quiz($1, $2::jsonb)", [quiz, JSON.stringify(allCorrect)]);
        await db.query("select public.course_submit_quiz($1, $2::jsonb)", [quiz, JSON.stringify({ main: ["b"] })]);

        const wrong = await db.query<{ r: { passed: boolean } }>("select public.course_submit_practice($1, $2, $3) as r", [
          practice,
          "code v1",
          "Hello, Assay!\n",
        ]);
        expect(wrong.rows[0].r.passed).toBe(false);
        const right = await db.query<{ r: { passed: boolean; score: number } }>("select public.course_submit_practice($1, $2, $3) as r", [
          practice,
          "code v2",
          "Hello, Assay!  \r\nC# is ready.\r\n\r\n",
        ]);
        expect(right.rows[0].r).toMatchObject({ passed: true, score: 5 });

        await db.query("select public.course_mark_viewed($1)", [lecture]);
        await expect(db.query("select public.course_mark_viewed($1)", [quiz])).rejects.toThrow(/Lecture not found/);

        const rows = await db.query<{ slide_id: string; score: number; completed: boolean; attempts: number; last_code: string | null }>(
          "select slide_id, score, completed, attempts, last_code from public.course_progress",
        );
        const bySlide = new Map(rows.rows.map((r) => [r.slide_id, r]));
        expect(bySlide.get(quiz)).toMatchObject({ score: 5, completed: true, attempts: 2 });
        expect(bySlide.get(practice)).toMatchObject({ score: 5, completed: true, attempts: 2, last_code: "code v2" });
        expect(bySlide.get(lecture)).toMatchObject({ completed: true });
        await expect(
          db.query("insert into public.course_progress (user_id, slide_id, score) values ($1, $2, 99)", [USER_A, quiz]),
        ).rejects.toThrow();
      });

      // Bob sees none of Ada's progress.
      await asUser(USER_B, async () => {
        const rows = await db.query<{ n: number }>("select count(*)::int as n from public.course_progress");
        expect(rows.rows[0].n).toBe(0);
      });
    });
  });

  it("runs a full interview with grading under RLS", async () => {
    const quiz = (
      await db.query<{ id: string; correct: string[]; options: { id: string }[] }>(
        `select t.id, s.correct_option_ids as correct, t.quiz->'options' as options
           from public.tasks t join private.task_solutions s on s.task_id = t.id
          where t.kind = 'quiz' and t.quiz->>'mode' = 'single' order by t.slug limit 1`,
      )
    ).rows[0];
    const practice = (await db.query<{ id: string }>(`select id from public.tasks where kind = 'practice' order by slug limit 1`)).rows[0];
    const wrongOption = quiz.options.map((o) => o.id).find((id) => !quiz.correct.includes(id))!;

    const interviewId = await asUser(USER_A, async () => {
      const iv = await db.query<{ id: string }>(
        `insert into public.interviews (method, level, budget_seconds) values ('manual', 'middle', 900) returning id`,
      );
      const id = iv.rows[0].id;
      await db.query(`insert into public.interview_items (interview_id, task_id, position) values ($1, $2, 0), ($1, $3, 1)`, [
        id,
        quiz.id,
        practice.id,
      ]);
      return id;
    });

    // Another user can neither see nor answer it.
    await asUser(USER_B, async () => {
      const seen = await db.query(`select * from public.interviews where id = $1`, [interviewId]);
      expect(seen.rows).toHaveLength(0);
      const item = await db.query(`select id from public.interview_items where interview_id = $1`, [interviewId]);
      expect(item.rows).toHaveLength(0);
    });

    await asUser(USER_A, async () => {
      const items = (
        await db.query<{ id: string; task_id: string }>(
          `select id, task_id from public.interview_items where interview_id = $1 order by position`,
          [interviewId],
        )
      ).rows;

      // Clients cannot write results directly.
      await expect(db.query(`update public.interview_items set score = 1 where id = $1`, [items[0].id])).rejects.toThrow();

      // Quiz answered correctly after opening the lecture → 0.85 credit.
      await db.query(`select public.mark_help_used($1)`, [items[0].id]);
      await db.query(`select public.submit_item($1, $2::jsonb, null, null, 42)`, [items[0].id, JSON.stringify({ selected: quiz.correct })]);
      await expect(
        db.query(`select public.submit_item($1, $2::jsonb)`, [items[0].id, JSON.stringify({ selected: [wrongOption] })]),
      ).rejects.toThrow(/already submitted/);

      // Practice: 3 of 4 tests.
      await db.query(`select public.submit_item($1, $2::jsonb, 3, 4, 300)`, [items[1].id, JSON.stringify({ files: { "/a.ts": "x" } })]);

      // Review is unavailable until the interview is finished.
      await expect(db.query(`select * from public.get_interview_review($1)`, [interviewId])).rejects.toThrow(/not completed/);

      const finished = await db.query<{ r: { score: number; grade: string } }>(`select public.finish_interview($1) as r`, [interviewId]);
      const { score, grade } = finished.rows[0].r;
      expect(score).toBeGreaterThan(70);
      expect(score).toBeLessThan(85);
      expect(grade).toBe("18K");

      const review = await db.query<{ is_correct: boolean; score: number; correct_option_ids: string[] | null; help_used: boolean }>(
        `select * from public.get_interview_review($1)`,
        [interviewId],
      );
      expect(review.rows).toHaveLength(2);
      expect(review.rows[0]).toMatchObject({ is_correct: true, help_used: true });
      expect(review.rows[0].score).toBeCloseTo(0.85, 5);
      expect(review.rows[0].correct_option_ids).toEqual(quiz.correct);
      expect(review.rows[1]).toMatchObject({ is_correct: false });
      expect(review.rows[1].score).toBeCloseTo(0.75, 5);

      const progress = await db.query<{ status: string }>(`select status from public.user_task_progress order by status`);
      expect(progress.rows.map((r) => r.status).sort()).toEqual(["failed", "passed"]);

      const mastery = await db.query<{ n: number }>(`select count(*)::int as n from public.user_skill_mastery`);
      expect(mastery.rows[0].n).toBeGreaterThan(0);
    });

    await asUser(USER_B, async () => {
      const progress = await db.query(`select * from public.user_task_progress`);
      expect(progress.rows).toHaveLength(0);
      await expect(db.query(`select public.finish_interview($1)`, [interviewId])).rejects.toThrow(/not found/);
    });
  });

  it("marks unanswered items as skipped when finishing", async () => {
    await asUser(USER_B, async () => {
      const iv = await db.query<{ id: string }>(
        `insert into public.interviews (method, level, budget_seconds) values ('manual', 'junior', 300) returning id`,
      );
      const task = (await db.query<{ id: string }>(`select id from public.tasks order by slug limit 1`)).rows[0];
      await db.query(`insert into public.interview_items (interview_id, task_id, position) values ($1, $2, 0)`, [iv.rows[0].id, task.id]);
      const res = await db.query<{ r: { score: number; grade: string } }>(`select public.finish_interview($1) as r`, [iv.rows[0].id]);
      expect(res.rows[0].r).toEqual({ score: 0, grade: "ORE" });
    });
  });

  describe("user roles", () => {
    const roleOf = async (id: string) =>
      (await db.query<{ role: string }>(`select role from public.profiles where id = $1`, [id])).rows[0]?.role;

    it("gives every new user the 'user' role and blocks self-promotion", async () => {
      expect(await roleOf(USER_A)).toBe("user");
      expect(await roleOf(USER_B)).toBe("user");

      await asUser(USER_B, async () => {
        const own = await db.query<{ is_admin: boolean }>(`select public.is_admin() as is_admin`);
        expect(own.rows[0].is_admin).toBe(false);

        // Profile fields stay editable; the role column does not.
        await db.query(`update public.profiles set display_name = 'Bobby' where id = $1`, [USER_B]);
        await expect(db.query(`update public.profiles set role = 'admin' where id = $1`, [USER_B])).rejects.toThrow(/permission denied/);
        await expect(db.query(`select public.set_user_role($1, 'admin')`, [USER_B])).rejects.toThrow(/Only admins/);

        // Without the admin role, only the user's own profile is visible.
        const visible = await db.query(`select id from public.profiles`);
        expect(visible.rows).toHaveLength(1);
      });
      expect(await roleOf(USER_B)).toBe("user");

      await asUser(null, async () => {
        await expect(db.query(`select public.is_admin()`)).rejects.toThrow(/permission denied/);
      });
    });

    it("promotes the earliest sign-up with the make-first-user-admin snippet", async () => {
      const snippet = readFileSync(path.resolve("supabase/snippets/make-first-user-admin.sql"), "utf8");
      await db.exec(snippet);
      await db.exec(snippet); // idempotent
      expect(await roleOf(USER_A)).toBe("admin");
      expect(await roleOf(USER_B)).toBe("user");
    });

    it("lets admins read all profiles and manage roles, keeping at least one admin", async () => {
      await asUser(USER_A, async () => {
        const all = await db.query(`select id from public.profiles`);
        expect(all.rows).toHaveLength(2);

        await db.query(`select public.set_user_role($1, 'admin')`, [USER_B]);
        await db.query(`select public.set_user_role($1, 'user')`, [USER_B]);
        await expect(db.query(`select public.set_user_role($1, 'user')`, [USER_A])).rejects.toThrow(/At least one admin/);
        await expect(db.query(`select public.set_user_role($1, 'admin')`, ["00000000-0000-4000-8000-0000000000ff"])).rejects.toThrow(
          /User not found/,
        );
      });
      expect(await roleOf(USER_A)).toBe("admin");
      expect(await roleOf(USER_B)).toBe("user");
    });
  });

  // Runs after "user roles": Ada (USER_A) is an admin, Bob (USER_B) is not.
  describe("admin content management", () => {
    const L = (en: string) => ({ en, uk: `${en} (uk)` });
    const newQuiz = {
      slug: "admin-quiz-one",
      kind: "quiz",
      complexity: 2,
      est_seconds: 60,
      title: L("Admin quiz"),
      prompt: L("Pick b"),
      explanation: L("Because b"),
      published: true,
      lecture: null,
      skills: [{ slug: "admin-skill", weight: 1 }],
      quiz: { mode: "single", options: [{ id: "a", text: L("A") }, { id: "b", text: L("B") }] },
      correct: ["b"],
    };

    it("rejects content writes from non-admins and anonymous users", async () => {
      await asUser(USER_B, async () => {
        await expect(db.query(`select public.admin_save_task($1::jsonb, true)`, [JSON.stringify(newQuiz)])).rejects.toThrow(/Only admins/);
        await expect(db.query(`select public.admin_get_task('js-typeof-null')`)).rejects.toThrow(/Only admins/);
        await expect(db.query(`select public.admin_delete_lecture('javascript')`)).rejects.toThrow(/Only admins/);
        await expect(db.query(`update public.tasks set complexity = 1`)).rejects.toThrow(/permission denied/);
      });
      await asUser(null, async () => {
        await expect(db.query(`select public.admin_save_skill('{}'::jsonb, true)`)).rejects.toThrow(/permission denied/);
      });
    });

    it("lets admins create a skill, lecture and gradable quiz", async () => {
      await asUser(USER_A, async () => {
        await db.query(`select public.admin_save_skill($1::jsonb, true)`, [
          JSON.stringify({ slug: "admin-skill", name: "Admin Skill", category: "practices", aliases: ["adm"], codeable: false, popularity: 10 }),
        ]);
        await db.query(`select public.admin_save_lecture($1::jsonb, true)`, [
          JSON.stringify({ slug: "admin-skill", skill: "admin-skill", title: L("T"), summary: L("S"), body: L("# Body"), reading_minutes: 3 }),
        ]);

        await expect(
          db.query(`select public.admin_save_task($1::jsonb, true)`, [JSON.stringify({ ...newQuiz, correct: ["z"] })]),
        ).rejects.toThrow(/existing option ids/);
        await expect(
          db.query(`select public.admin_save_task($1::jsonb, true)`, [JSON.stringify({ ...newQuiz, skills: [{ slug: "nope", weight: 1 }] })]),
        ).rejects.toThrow(/Unknown skill: nope/);

        await db.query(`select public.admin_save_task($1::jsonb, true)`, [JSON.stringify(newQuiz)]);
        const got = (await db.query<{ t: Record<string, unknown> }>(`select public.admin_get_task('admin-quiz-one') as t`)).rows[0].t;
        expect(got).toMatchObject({ kind: "quiz", lecture: "admin-skill", correct: ["b"], source: "admin", used_in_interviews: false });

        // Changing the kind of an existing task is refused.
        await expect(
          db.query(`select public.admin_save_task($1::jsonb, false)`, [JSON.stringify({ ...newQuiz, kind: "practice", quiz: null, practice: {} })]),
        ).rejects.toThrow(/kind/);
      });

      const flags = await db.query<{ has_content: boolean; source: string }>(`select has_content, source from public.skills where slug = 'admin-skill'`);
      expect(flags.rows[0]).toEqual({ has_content: true, source: "admin" });
      const sol = await db.query<{ correct_option_ids: string[] }>(
        `select s.correct_option_ids from private.task_solutions s join public.tasks t on t.id = s.task_id where t.slug = 'admin-quiz-one'`,
      );
      expect(sol.rows[0].correct_option_ids).toEqual(["b"]);
    });

    it("keeps admin edits when the seed runs again", async () => {
      const seedTask = (await db.query<{ slug: string }>(`select slug from public.tasks where kind = 'quiz' and source = 'seed' order by slug limit 1`)).rows[0].slug;
      await asUser(USER_A, async () => {
        const t = (await db.query<{ t: Record<string, unknown> }>(`select public.admin_get_task($1) as t`, [seedTask])).rows[0].t;
        await db.query(`select public.admin_save_task($1::jsonb, false)`, [JSON.stringify({ ...t, title: L("Edited by admin") })]);
      });

      await db.exec(readFileSync(seedPath, "utf8"));

      const rows = await db.query<{ slug: string; title: { en: string }; published: boolean }>(
        `select slug, title, published from public.tasks where slug in ($1, 'admin-quiz-one') order by slug`,
        [seedTask],
      );
      expect(rows.rows.find((r) => r.slug === seedTask)?.title.en).toBe("Edited by admin");
      expect(rows.rows.find((r) => r.slug === "admin-quiz-one")?.published).toBe(true);
      const links = await db.query<{ n: number }>(
        `select count(*)::int as n from public.task_skills ts join public.tasks t on t.id = ts.task_id where t.slug = $1`,
        [seedTask],
      );
      expect(links.rows[0].n).toBeGreaterThan(0);
    }, 30_000); // Runs the whole seed again: 3 s or more.

    describe("courses", () => {
      const course = {
        slug: "admin-course",
        title: L("Admin course"),
        summary: L("Made in the admin panel"),
        topics: [L("One")],
        published: true,
      };

      it("rejects course writes from non-admins", async () => {
        await asUser(USER_B, async () => {
          await expect(db.query(`select public.admin_save_course($1::jsonb, true)`, [JSON.stringify(course)])).rejects.toThrow(/Only admins/);
          await expect(db.query(`select public.admin_delete_course('csharp')`)).rejects.toThrow(/Only admins/);
          const slide = (await db.query<{ id: string }>(`select id from public.course_slides where slug = 'terminology'`)).rows[0].id;
          await expect(db.query(`select public.admin_get_course_slide($1)`, [slide])).rejects.toThrow(/Only admins/);
          await expect(db.query(`select public.admin_delete_course_slide($1)`, [slide])).rejects.toThrow(/Only admins/);
          await expect(db.query(`update public.course_slides set title = '{}'`)).rejects.toThrow(/permission denied/);
        });
      });

      it("lets admins build, grade, reorder and delete a course", async () => {
        await asUser(USER_A, async () => {
          await db.query(`select public.admin_save_course($1::jsonb, true)`, [JSON.stringify(course)]);
          const moduleId = (
            await db.query<{ id: string }>(`select public.admin_save_course_module($1::jsonb, true) as id`, [
              JSON.stringify({ course: "admin-course", slug: "basics", title: L("Basics") }),
            ])
          ).rows[0].id;

          const quizSlide = {
            course: "admin-course",
            module_id: moduleId,
            slug: "admin-quiz",
            kind: "quiz",
            title: L("Quiz"),
            body: L(""),
            quiz: {
              questions: [
                { id: "q1", mode: "single", prompt: L("Pick b"), options: [{ id: "a", text: L("A") }, { id: "b", text: L("B") }], correct: ["b"] },
                { id: "q2", mode: "multi", prompt: L("Pick a and c"), options: [{ id: "a", text: L("A") }, { id: "c", text: L("C") }], correct: ["a", "c"] },
              ],
            },
          };
          const quizId = (await db.query<{ id: string }>(`select public.admin_save_course_slide($1::jsonb, true) as id`, [JSON.stringify(quizSlide)])).rows[0].id;
          const practiceId = (
            await db.query<{ id: string }>(`select public.admin_save_course_slide($1::jsonb, true) as id`, [
              JSON.stringify({
                course: "admin-course",
                module_id: moduleId,
                slug: "admin-practice",
                kind: "practice",
                title: L("Practice"),
                body: L("Print 42"),
                practice: { language: "csharp", starter: "// start", solution: "// done", expected_output: "42\n", max_score: 3 },
              }),
            ])
          ).rows[0].id;

          const saved = (await db.query<{ s: Record<string, unknown> }>(`select public.admin_get_course_slide($1) as s`, [quizId])).rows[0].s;
          expect(saved).toMatchObject({ kind: "quiz", max_score: 2, source: "admin", quiz_answers: { q1: ["b"], q2: ["a", "c"] } });
          expect(JSON.stringify(saved.quiz)).not.toContain("correct");

          // Reorder: practice first.
          await db.query(`select public.admin_reorder_course_items('slide', $1::uuid[])`, [[practiceId, quizId]]);
          const order = await db.query<{ slug: string }>(`select slug from public.course_slides where module_id = $1 order by sort_order`, [moduleId]);
          expect(order.rows.map((r) => r.slug)).toEqual(["admin-practice", "admin-quiz"]);

          // Edit the practice: the expected output changes, so the old answer no longer passes.
          const practice = (await db.query<{ s: Record<string, unknown> }>(`select public.admin_get_course_slide($1) as s`, [practiceId])).rows[0].s;
          await db.query(`select public.admin_save_course_slide($1::jsonb, false)`, [
            JSON.stringify({ ...practice, practice: { starter: "// start", solution: "// done", expected_output: "43", max_score: 3 } }),
          ]);
        });

        const graded = await asUser(null, async () => {
          const quiz = (await db.query<{ id: string }>(`select id from public.course_slides where slug = 'admin-quiz'`)).rows[0].id;
          const practice = (await db.query<{ id: string }>(`select id from public.course_slides where slug = 'admin-practice'`)).rows[0].id;
          return {
            quiz: (await db.query<{ r: { score: number } }>(`select public.course_submit_quiz($1, $2::jsonb) as r`, [quiz, JSON.stringify({ q1: ["b"], q2: ["c", "a"] })])).rows[0].r,
            old: (await db.query<{ r: { passed: boolean } }>(`select public.course_submit_practice($1, '', '42') as r`, [practice])).rows[0].r,
            fresh: (await db.query<{ r: { passed: boolean; max: number } }>(`select public.course_submit_practice($1, '', '43') as r`, [practice])).rows[0].r,
          };
        });
        expect(graded.quiz.score).toBe(2);
        expect(graded.old.passed).toBe(false);
        expect(graded.fresh).toMatchObject({ passed: true, max: 3 });

        await asUser(USER_A, async () => {
          await db.query(`select public.admin_delete_course('admin-course')`);
        });
        const left = await db.query<{ n: number }>(`select count(*)::int as n from public.course_slides where slug like 'admin-%'`);
        expect(left.rows[0].n).toBe(0);
      });

      it("reveals quiz notes only with the graded result and drops the note of an edited question", async () => {
        const id = (await db.query<{ id: string }>(`select s.id from public.course_slides s join public.courses c on c.id = s.course_id where c.slug = 'design-patterns' and s.slug = 'intro-quiz'`)).rows[0].id;
        const notes = async () => (await db.query<{ r: { notes: Record<string, { en: string; uk: string }> } }>(`select public.course_submit_quiz($1, '{}'::jsonb) as r`, [id])).rows[0].r.notes;

        await asUser(null, async () => {
          const open = (await db.query<{ quiz: { questions: object[] } }>(`select quiz from public.course_slides where id = $1`, [id])).rows[0].quiz.questions;
          expect(open.some((q) => "note" in q || "correct" in q)).toBe(false);
          expect((await notes()).what.en).toMatch(/not ready-made code/);
        });

        const before = await asUser(USER_A, notes);
        const kept = Object.keys(before).filter((q) => q !== "what");
        expect(kept.length).toBeGreaterThan(1);
        await asUser(USER_A, async () => {
          type Slide = { quiz: { questions: { id: string; prompt: unknown; correct?: string[] }[] }; quiz_answers: Record<string, string[]> };
          const s = (await db.query<{ s: Slide }>(`select public.admin_get_course_slide($1) as s`, [id])).rows[0].s;
          const questions = s.quiz.questions.map((q) => ({
            ...q,
            correct: q.id === kept[0] ? ["d"] : s.quiz_answers[q.id],
            ...(q.id === "what" ? { prompt: L("Rewritten") } : {}),
          }));
          expect(s.quiz_answers[kept[0]]).not.toEqual(["d"]);
          await db.query(`select public.admin_save_course_slide($1::jsonb, false)`, [JSON.stringify({ ...s, quiz: { questions } })]);
          expect(Object.keys(await notes()).sort()).toEqual(kept.slice(1).sort());
        });
      });

      it("keeps admin course edits when the seed runs again", async () => {
        await asUser(USER_A, async () => {
          const lecture = (await db.query<{ id: string }>(`select id from public.course_slides where slug = 'hello-world'`)).rows[0].id;
          const s = (await db.query<{ s: Record<string, unknown> }>(`select public.admin_get_course_slide($1) as s`, [lecture])).rows[0].s;
          await db.query(`select public.admin_save_course_slide($1::jsonb, false)`, [JSON.stringify({ ...s, title: L("Edited hello") })]);
          await db.query(`select public.admin_save_course_slide($1::jsonb, true)`, [
            JSON.stringify({ course: "csharp", module_id: s.module_id, slug: "extra-notes", kind: "lecture", title: L("Extra"), body: L("Notes") }),
          ]);
        });

        await db.exec(readFileSync(seedPath, "utf8"));

        const rows = await db.query<{ slug: string; title: { en: string }; source: string }>(
          `select slug, title, source from public.course_slides where slug in ('hello-world', 'extra-notes', 'before-you-start') order by slug`,
        );
        expect(rows.rows.map((r) => [r.slug, r.title.en, r.source])).toEqual([
          ["before-you-start", "Before you start", "seed"],
          ["extra-notes", "Extra", "admin"],
          ["hello-world", "Edited hello", "admin"],
        ]);
      }, 30_000); // Runs the whole seed again: 3 s or more.
    });

    it("lets admins save SQL practices with a setup script and rejects unknown languages", async () => {
      await asUser(USER_A, async () => {
        const moduleId = (
          await db.query<{ id: string }>(
            "select m.id from public.course_modules m join public.courses c on c.id = m.course_id where c.slug = 'databases' order by m.sort_order limit 1",
          )
        ).rows[0].id;
        const slide = (language: string) => ({
          course: "databases",
          module_id: moduleId,
          slug: `admin-sql-${language}`,
          kind: "practice",
          title: L("SQL"),
          body: L("Select one"),
          practice: { language, setup: "CREATE TABLE t (x int);", starter: "-- go", solution: "SELECT 1;", expected_output: "1", max_score: 2 },
        });
        const id = (await db.query<{ id: string }>("select public.admin_save_course_slide($1::jsonb, true) as id", [JSON.stringify(slide("sql"))])).rows[0].id;
        const saved = (await db.query<{ s: { practice: Record<string, string> } }>("select public.admin_get_course_slide($1) as s", [id])).rows[0].s;
        expect(saved.practice).toEqual({ language: "sql", setup: "CREATE TABLE t (x int);", starter: "-- go" });
        await expect(
          db.query("select public.admin_save_course_slide($1::jsonb, true)", [JSON.stringify(slide("cobol"))]),
        ).rejects.toThrow(/Unknown practice language/);
        await db.query("select public.admin_delete_course_slide($1)", [id]);

        // Git practices (the in-browser simulator) keep their setup script too.
        const gitSlide = { ...slide("git"), practice: { language: "git", setup: "git init", starter: "# go", solution: "git status", expected_output: "HEAD: main", max_score: 5 } };
        const gitId = (await db.query<{ id: string }>("select public.admin_save_course_slide($1::jsonb, true) as id", [JSON.stringify(gitSlide)])).rows[0].id;
        const savedGit = (await db.query<{ s: { practice: Record<string, string> } }>("select public.admin_get_course_slide($1) as s", [gitId])).rows[0].s;
        expect(savedGit.practice).toEqual({ language: "git", setup: "git init", starter: "# go" });
        await db.query("select public.admin_delete_course_slide($1)", [gitId]);

        // …and config practices their checklist.
        const configSlide = { ...slide("config"), practice: { language: "config", setup: "{}", starter: "FROM a", solution: "FROM b", expected_output: "[x] base", max_score: 5 } };
        const configId = (await db.query<{ id: string }>("select public.admin_save_course_slide($1::jsonb, true) as id", [JSON.stringify(configSlide)])).rows[0].id;
        const savedConfig = (await db.query<{ s: { practice: Record<string, string> } }>("select public.admin_get_course_slide($1) as s", [configId])).rows[0].s;
        expect(savedConfig.practice).toEqual({ language: "config", setup: "{}", starter: "FROM a" });
        await db.query("select public.admin_delete_course_slide($1)", [configId]);

        // …and CRM practices the environment and the checklist.
        const crmSlide = { ...slide("crm"), practice: { language: "crm", setup: "{}", starter: "# go", solution: "save", expected_output: "[x] saved", max_score: 5 } };
        const crmId = (await db.query<{ id: string }>("select public.admin_save_course_slide($1::jsonb, true) as id", [JSON.stringify(crmSlide)])).rows[0].id;
        const savedCrm = (await db.query<{ s: { practice: Record<string, string> } }>("select public.admin_get_course_slide($1) as s", [crmId])).rows[0].s;
        expect(savedCrm.practice).toEqual({ language: "crm", setup: "{}", starter: "# go" });
        await db.query("select public.admin_delete_course_slide($1)", [crmId]);
      });
    });

    it("issues a course certificate at 90% of the points, once, and lets anyone verify it", async () => {
      // A small course: a 1-point quiz and a 10-point practice (11 points; 90% needs 10).
      const ids = await asUser(USER_A, async () => {
        await db.query(`select public.admin_save_course($1::jsonb, true)`, [
          JSON.stringify({ slug: "cert-course", title: L("Cert course"), summary: L("S"), topics: [], published: true }),
        ]);
        const moduleId = (
          await db.query<{ id: string }>(`select public.admin_save_course_module($1::jsonb, true) as id`, [
            JSON.stringify({ course: "cert-course", slug: "only", title: L("Only") }),
          ])
        ).rows[0].id;
        const save = async (slide: Record<string, unknown>) =>
          (await db.query<{ id: string }>(`select public.admin_save_course_slide($1::jsonb, true) as id`, [JSON.stringify({ course: "cert-course", module_id: moduleId, ...slide })])).rows[0].id;
        return {
          course: (await db.query<{ id: string }>(`select id from public.courses where slug = 'cert-course'`)).rows[0].id,
          quiz: await save({
            slug: "cert-quiz",
            kind: "quiz",
            title: L("Q"),
            quiz: { questions: [{ id: "q1", mode: "single", prompt: L("?"), options: [{ id: "a", text: L("A") }, { id: "b", text: L("B") }], correct: ["a"] }] },
          }),
          practice: await save({
            slug: "cert-practice",
            kind: "practice",
            title: L("P"),
            body: L("Print ok"),
            practice: { starter: "x", solution: "y", expected_output: "ok", max_score: 10 },
          }),
        };
      });

      type Cert = { id: string; new: boolean } | null;
      await asUser(USER_B, async () => {
        const quiz = (await db.query<{ r: { certificate: Cert } }>(`select public.course_submit_quiz($1, '{"q1":["a"]}') as r`, [ids.quiz])).rows[0].r;
        expect(quiz.certificate).toBeNull();
        const claim = (await db.query<{ r: { percent: number; certificate: Cert } }>(`select public.course_claim_certificate($1) as r`, [ids.course])).rows[0].r;
        expect(claim).toEqual({ percent: 9, certificate: null });

        const practice = (await db.query<{ r: { certificate: Cert } }>(`select public.course_submit_practice($1, 'code', 'ok') as r`, [ids.practice])).rows[0].r;
        expect(practice.certificate).toMatchObject({ new: true });
        const again = (await db.query<{ r: { certificate: Cert } }>(`select public.course_claim_certificate($1) as r`, [ids.course])).rows[0].r;
        expect(again.certificate).toEqual({ id: practice.certificate!.id, new: false });

        const name = (await db.query<{ display_name: string }>(`select display_name from public.profiles where id = $1`, [USER_B])).rows[0].display_name;
        const mine = await db.query<{ holder_name: string; score_percent: number }>(`select holder_name, score_percent from public.course_certificates`);
        expect(mine.rows).toEqual([{ holder_name: name, score_percent: 100 }]);
        await expect(db.query(`insert into public.course_certificates (user_id, course_id, holder_name, score_percent) values ($1, $2, 'x', 100)`, [USER_B, ids.course])).rejects.toThrow();
      });

      const certId = (await db.query<{ id: string }>(`select id from public.course_certificates where user_id = $1`, [USER_B])).rows[0].id;
      await asUser(USER_A, async () => {
        const others = await db.query<{ n: number }>(`select count(*)::int as n from public.course_certificates`);
        expect(others.rows[0].n).toBe(0); // Ada can't list Bob's certificates…
      });
      const publicView = await asUser(null, async () =>
        (await db.query<{ c: Record<string, unknown> }>(`select public.get_course_certificate($1) as c`, [certId])).rows[0].c,
      );
      // …but anyone with the link can verify it.
      expect(publicView).toMatchObject({ score_percent: 100, course_slug: "cert-course", course_title: { en: "Cert course" } });
      await asUser(null, async () => {
        await expect(db.query(`select public.course_claim_certificate($1)`, [ids.course])).rejects.toThrow(/permission denied/);
      });
    });

    it("lets an admin take a certificate at any score, on request only, always showing 100%", async () => {
      type Cert = { id: string; new: boolean } | null;
      const course = (await db.query<{ id: string }>(`select id from public.courses where slug = 'cert-course'`)).rows[0].id;
      const slide = async (slug: string) => (await db.query<{ id: string }>(`select id from public.course_slides where course_id = $1 and slug = $2`, [course, slug])).rows[0].id;
      const [quiz, practice] = [await slide("cert-quiz"), await slide("cert-practice")];
      const claim = async () => (await db.query<{ r: { percent: number | null; certificate: Cert } }>(`select public.course_claim_certificate($1) as r`, [course])).rows[0].r;
      const stored = async () => (await db.query<{ id: string; score_percent: number }>(`select id, score_percent from public.course_certificates`)).rows;

      await asUser(USER_A, async () => {
        // A submission below 90% doesn't issue one by itself, even to an admin.
        const wrong = (await db.query<{ r: { certificate: Cert } }>(`select public.course_submit_quiz($1, '{"q1":["b"]}') as r`, [quiz])).rows[0].r;
        expect(wrong.certificate).toBeNull();

        const first = await claim();
        expect(first).toMatchObject({ percent: 0, certificate: { new: true } });
        const id = first.certificate!.id;
        expect(await stored()).toEqual([{ id, score_percent: 100 }]);
        expect((await claim()).certificate).toEqual({ id, new: false });

        // Later submissions leave it as it is.
        const right = (await db.query<{ r: { certificate: Cert } }>(`select public.course_submit_quiz($1, '{"q1":["a"]}') as r`, [quiz])).rows[0].r;
        expect(right.certificate).toEqual({ id, new: false });
        const passed = (await db.query<{ r: { certificate: Cert } }>(`select public.course_submit_practice($1, 'code', 'ok') as r`, [practice])).rows[0].r;
        expect(passed.certificate).toEqual({ id, new: false });
        expect(await stored()).toEqual([{ id, score_percent: 100 }]);

        // Nothing to certify in an unknown course.
        const unknown = await db.query<{ r: unknown }>(`select public.course_claim_certificate('00000000-0000-4000-8000-0000000000ff') as r`);
        expect(unknown.rows[0].r).toEqual({ percent: null, certificate: null });
      });

      // One issued with a lower score before this rule is raised, keeping its id; a passed one isn't "new" again.
      for (const [old, isNew] of [[9, true], [93, false]] as const) {
        await db.query(`update public.course_certificates set score_percent = $1 where user_id = $2`, [old, USER_A]);
        await asUser(USER_A, async () => {
          const [{ id }] = await stored();
          expect((await claim()).certificate).toEqual({ id, new: isNew });
          expect(await stored()).toEqual([{ id, score_percent: 100 }]);
        });
      }
    });

    it("lets a learner delete their own certificate and get a new one", async () => {
      const course = (await db.query<{ id: string }>(`select id from public.courses where slug = 'cert-course'`)).rows[0].id;
      const idOf = async (user: string) =>
        (await db.query<{ id: string }>(`select id from public.course_certificates where user_id = $1 and course_id = $2`, [user, course])).rows[0]?.id;
      const remove = async (id: string) => (await db.query(`delete from public.course_certificates where id = $1 returning id`, [id])).rows.length;
      const [ada, bob] = [await idOf(USER_A), await idOf(USER_B)];

      // Nobody else can delete it: not another learner, not an admin, not a visitor.
      await asUser(USER_A, async () => expect(await remove(bob)).toBe(0));
      await asUser(USER_B, async () => expect(await remove(ada)).toBe(0));
      await asUser(null, async () => {
        await expect(remove(bob)).rejects.toThrow(/permission denied/);
      });
      expect(await idOf(USER_B)).toBe(bob);

      await asUser(USER_B, async () => {
        expect(await remove(bob)).toBe(1);
        expect((await db.query<{ c: unknown }>(`select public.get_course_certificate($1) as c`, [bob])).rows[0].c).toBeNull();
        // Progress is kept, so a new one is issued at once, under a new id.
        const claim = (await db.query<{ r: { percent: number; certificate: { id: string; new: boolean } } }>(`select public.course_claim_certificate($1) as r`, [course])).rows[0].r;
        expect(claim).toMatchObject({ percent: 100, certificate: { new: true } });
        expect(claim.certificate.id).not.toBe(bob);
      });
      expect(await idOf(USER_A)).toBe(ada);
    });

    it("unpublishes tasks used in interviews instead of deleting them", async () => {
      const used = (await db.query<{ slug: string }>(`select t.slug from public.interview_items ii join public.tasks t on t.id = ii.task_id limit 1`)).rows[0].slug;
      await asUser(USER_A, async () => {
        await expect(db.query(`select public.admin_delete_task($1)`, [used])).rejects.toThrow(/unpublish/);
        await db.query(`select public.admin_set_task_published($1, false)`, [used]);
        // Admins still see the unpublished task; ordinary users do not.
        expect((await db.query(`select 1 from public.tasks where slug = $1`, [used])).rows).toHaveLength(1);
        await db.query(`select public.admin_delete_task('admin-quiz-one')`);
        await expect(db.query(`select public.admin_delete_skill('admin-skill')`)).rejects.toThrow(/still used/);
        await db.query(`select public.admin_delete_lecture('admin-skill')`);
        await db.query(`select public.admin_delete_skill('admin-skill')`);
      });
      await asUser(USER_B, async () => {
        expect((await db.query(`select 1 from public.tasks where slug = $1`, [used])).rows).toHaveLength(0);
      });
    });

    it("seeds published .NET interview tasks copied from the C# courses", async () => {
      const rows = (
        await db.query<{ kind: string; n: number; linked: number; keyed: number }>(
          `select t.kind, count(*)::int as n, count(t.copied_from_slide_id)::int as linked,
                  count(coalesce(sol.expected_output, array_to_string(sol.correct_option_ids, ',')))::int as keyed
             from public.tasks t
             join public.course_slides s on s.id = t.copied_from_slide_id
             join public.courses c on c.id = s.course_id and c.slug = 'dotnet-interview'
             join private.task_solutions sol on sol.task_id = t.id
            where t.published and t.source = 'seed'
            group by t.kind order by t.kind`,
        )
      ).rows;
      expect(rows.map((r) => r.kind)).toEqual(["quiz", "practice"]);
      for (const r of rows) {
        expect(r.n).toBeGreaterThan(10);
        expect(r.linked).toBe(r.n);
        expect(r.keyed).toBe(r.n);
      }
      const flags = (
        await db.query<{ slug: string; has_content: boolean; lecture: string | null }>(
          `select s.slug, s.has_content, (select l.slug from public.lectures l where l.skill_id = s.id limit 1) as lecture
             from public.skills s where s.slug in ('csharp', 'dotnet', 'aspnet-core', 'linq', 'dotnet-async') order by s.slug`,
        )
      ).rows;
      expect(flags).toHaveLength(5);
      for (const f of flags) expect(f, f.slug).toMatchObject({ has_content: true, lecture: f.slug });
    });

    it("seeds JavaScript interview tasks from the JavaScript course and grades their output", async () => {
      const rows = (
        await db.query<{ kind: string; n: number; linked: number; keyed: number }>(
          `select t.kind, count(*)::int as n, count(t.copied_from_slide_id)::int as linked,
                  count(coalesce(sol.expected_output, array_to_string(sol.correct_option_ids, ',')))::int as keyed
             from public.tasks t
             join public.course_slides s on s.id = t.copied_from_slide_id
             join public.courses c on c.id = s.course_id and c.slug = 'javascript'
             join private.task_solutions sol on sol.task_id = t.id
            where t.published and t.source = 'seed'
            group by t.kind order by t.kind`,
        )
      ).rows;
      expect(rows.map((r) => r.kind)).toEqual(["quiz", "practice"]);
      for (const r of rows) {
        expect(r.n).toBeGreaterThan(100);
        expect(r.linked).toBe(r.n);
        expect(r.keyed).toBe(r.n);
      }

      const task = (
        await db.query<{ id: string; practice: { runner: string; language: string }; expected: string; files: Record<string, string> }>(
          `select t.id, t.practice, sol.expected_output as expected, sol.solution_files as files
             from public.tasks t join private.task_solutions sol on sol.task_id = t.id
            where t.slug = 'javascript-fizzbuzz'`,
        )
      ).rows[0];
      expect(task.practice).toMatchObject({ runner: "output", language: "javascript" });
      expect(Object.keys(task.files)).toEqual(["main.js"]);

      const graded = await asUser(USER_B, async () => {
        const results: { is_correct: boolean; score: number }[] = [];
        for (const output of ["wrong output", task.expected]) {
          const iv = await db.query<{ id: string }>(
            `insert into public.interviews (method, level, budget_seconds) values ('manual', 'junior', 900) returning id`,
          );
          const item = await db.query<{ id: string }>(
            `insert into public.interview_items (interview_id, task_id, position) values ($1, $2, 0) returning id`,
            [iv.rows[0].id, task.id],
          );
          await db.query(`select public.submit_item($1, $2::jsonb)`, [
            item.rows[0].id,
            JSON.stringify({ files: { "main.js": "console.log(1)" }, output }),
          ]);
          results.push((await db.query<(typeof results)[number]>(`select is_correct, score from public.interview_items where id = $1`, [item.rows[0].id])).rows[0]);
        }
        return results;
      });
      expect(graded[0]).toMatchObject({ is_correct: false, score: 0 });
      expect(graded[1]).toMatchObject({ is_correct: true, score: 1 });
    });

    it("seeds HTML, CSS and Dynamics CRM practices with their checklists and grades the checklist result", async () => {
      const rows = (
        await db.query<{ course: string; language: string; n: number; with_setup: number; keyed: number }>(
          `select c.slug as course, t.practice ->> 'language' as language, count(*)::int as n,
                  count(t.practice ->> 'setup')::int as with_setup, count(sol.expected_output)::int as keyed
             from public.tasks t
             join public.course_slides s on s.id = t.copied_from_slide_id
             join public.courses c on c.id = s.course_id and c.slug in ('html', 'css', 'dynamics-crm')
             join private.task_solutions sol on sol.task_id = t.id
            where t.published and t.source = 'seed' and t.kind = 'practice'
            group by 1, 2 order by 1, 2`,
        )
      ).rows;
      const checklists = rows.filter((r) => ["html", "css", "crm"].includes(r.language));
      expect(checklists.map((r) => `${r.course}:${r.language}`)).toEqual(["css:css", "dynamics-crm:crm", "html:html"]);
      for (const r of checklists) {
        expect(r.n).toBeGreaterThan(100);
        expect(r.with_setup).toBe(r.n);
        expect(r.keyed).toBe(r.n);
      }

      const task = (
        await db.query<{ id: string; expected: string; file: string }>(
          `select t.id, sol.expected_output as expected, (select key from jsonb_object_keys(sol.solution_files) as key limit 1) as file
             from public.tasks t join private.task_solutions sol on sol.task_id = t.id
            where t.source = 'seed' and t.practice ->> 'language' = 'css' order by t.slug limit 1`,
        )
      ).rows[0];
      expect(task.file).toBe("style.css");
      expect(task.expected).toMatch(/^\[x\] /);

      const graded = await asUser(USER_B, async () => {
        const results: { is_correct: boolean }[] = [];
        for (const output of [task.expected.replace("[x]", "[ ]"), task.expected]) {
          const iv = await db.query<{ id: string }>(
            `insert into public.interviews (method, level, budget_seconds) values ('manual', 'junior', 900) returning id`,
          );
          const item = await db.query<{ id: string }>(
            `insert into public.interview_items (interview_id, task_id, position) values ($1, $2, 0) returning id`,
            [iv.rows[0].id, task.id],
          );
          await db.query(`select public.submit_item($1, $2::jsonb)`, [item.rows[0].id, JSON.stringify({ files: { "style.css": "a {}" }, output })]);
          results.push((await db.query<(typeof results)[number]>(`select is_correct from public.interview_items where id = $1`, [item.rows[0].id])).rows[0]);
        }
        return results;
      });
      expect(graded.map((g) => g.is_correct)).toEqual([false, true]);
    });

    it("copies course quiz questions and practices into draft tasks, once, and grades output practices", async () => {
      const skill = (await db.query<{ slug: string }>(`select slug from public.skills order by slug limit 1`)).rows[0].slug;
      const quizSlide = (
        await db.query<{ id: string; qid: string; n: number }>(
          // A course the seed doesn't copy into tasks itself (content/course-tasks.ts), so nothing is imported yet.
          `select s.id, s.quiz->'questions'->0->>'id' as qid, jsonb_array_length(s.quiz->'questions') as n
             from public.course_slides s join public.courses c on c.id = s.course_id
            where c.slug = 'databases' and s.kind = 'quiz' order by s.sort_order limit 1`,
        )
      ).rows[0];
      const sqlSlide = (
        await db.query<{ id: string }>(
          "select s.id from public.course_slides s join public.courses c on c.id = s.course_id where c.slug = 'databases' and s.slug = 'first-query'",
        )
      ).rows[0].id;
      const items = JSON.stringify([
        { slide: quizSlide.id, question: quizSlide.qid },
        { slide: sqlSlide, question: null },
      ]);
      const options = JSON.stringify({ skills: [{ slug: skill, weight: 1 }], complexity: 2, quiz_seconds: 90, practice_seconds: 600 });

      await asUser(USER_B, async () => {
        await expect(db.query(`select public.admin_import_course_items($1::jsonb, $2::jsonb)`, [items, options])).rejects.toThrow(/Only admins/);
      });

      const slugs = await asUser(USER_A, async () => {
        const first = (await db.query<{ r: { created: string[]; skipped: number } }>(
          `select public.admin_import_course_items($1::jsonb, $2::jsonb) as r`,
          [items, options],
        )).rows[0].r;
        expect(first.created).toHaveLength(2);
        expect(first.skipped).toBe(0);
        const again = (await db.query<{ r: { created: string[]; skipped: number } }>(
          `select public.admin_import_course_items($1::jsonb, $2::jsonb) as r`,
          [items, options],
        )).rows[0].r;
        expect(again).toEqual({ created: [], skipped: 2 });
        return first.created;
      });

      const rows = (
        await db.query<{ slug: string; kind: string; published: boolean; title: { en: string }; quiz: { options: unknown[] } | null; practice: { runner: string; language: string; setup: string } | null; correct: string[] | null; expected: string | null; key: string[] | null }>(
          `select t.slug, t.kind, t.published, t.title, t.quiz, t.practice, sol.correct_option_ids as correct, sol.expected_output as expected,
                  array(select jsonb_array_elements_text(k.quiz_answers -> t.copied_from_question)) as key
             from public.tasks t
             join private.task_solutions sol on sol.task_id = t.id
             left join private.course_slide_keys k on k.slide_id = t.copied_from_slide_id
            where t.slug = any($1) order by t.kind`,
          [slugs],
        )
      ).rows;
      const [quizTask, practiceTask] = rows; // enum order: quiz, practice
      expect(quizTask.kind).toBe("quiz");
      expect(quizTask.published).toBe(false);
      expect(quizTask.quiz?.options.length).toBeGreaterThan(1);
      expect([...(quizTask.correct ?? [])].sort()).toEqual([...(quizTask.key ?? [])].sort());
      if (quizSlide.n > 1) expect(quizTask.title.en).toMatch(/ · 1$/);
      expect(practiceTask.practice).toMatchObject({ runner: "output", language: "sql" });
      expect(practiceTask.practice?.setup).toContain("CREATE TABLE categories");
      expect(practiceTask.expected).toBeTruthy();

      // An output practice in an interview: wrong output fails, the expected output passes.
      const practiceId = (await db.query<{ id: string }>(`select id from public.tasks where slug = $1`, [practiceTask.slug])).rows[0].id;
      const graded = await asUser(USER_B, async () => {
        const results: { is_correct: boolean; score: number; tests_passed: number; tests_total: number }[] = [];
        for (const output of ["nope", practiceTask.expected!]) {
          const iv = await db.query<{ id: string }>(
            `insert into public.interviews (method, level, budget_seconds) values ('manual', 'middle', 900) returning id`,
          );
          const item = await db.query<{ id: string }>(
            `insert into public.interview_items (interview_id, task_id, position) values ($1, $2, 0) returning id`,
            [iv.rows[0].id, practiceId],
          );
          await db.query(`select public.submit_item($1, $2::jsonb)`, [
            item.rows[0].id,
            JSON.stringify({ files: { "query.sql": "select 1" }, output }),
          ]);
          results.push(
            (await db.query<(typeof results)[number]>(`select is_correct, score, tests_passed, tests_total from public.interview_items where id = $1`, [item.rows[0].id])).rows[0],
          );
        }
        return results;
      });
      expect(graded[0]).toMatchObject({ is_correct: false, score: 0, tests_passed: 0, tests_total: 1 });
      expect(graded[1]).toMatchObject({ is_correct: true, score: 1, tests_passed: 1, tests_total: 1 });
    });
  });
});
