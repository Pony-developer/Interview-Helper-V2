/**
 * The Git simulator (src/lib/git-sim) and every Git practice of the courses: the reference solution
 * must reproduce `expectedOutput` exactly and the starter must not. Regenerate snapshots with
 *   npx tsx scripts/verify-git-practice.ts --write
 */
import { describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { merge3 } from "@/lib/git-sim/diff";
import { newRepo, runGitPractice, runLine, runScript, snapshot } from "@/lib/git-sim";
import { checkGitPractice } from "@/lib/git-sim/verify";

function sim(script: string) {
  const repo = newRepo();
  const transcript = runScript(repo, script);
  return { repo, transcript, last: transcript[transcript.length - 1] };
}

describe("git simulator", () => {
  it("refuses git commands outside a repository but runs shell commands", () => {
    const { transcript } = sim('git status\necho "hi" > a.txt\ncat a.txt');
    expect(transcript[0].error).toBe(true);
    expect(transcript[0].output).toMatch(/not a git repository/);
    expect(transcript[2].output).toBe("hi");
  });

  it("records commits, statuses and a fast-forward merge", () => {
    const { repo, transcript } = sim(`git init
echo "# Shop" > README.md
git add .
git commit -m "Initial commit"
git switch -c feature
echo "x" > x.txt
git add x.txt && git commit -m "Add x"
git switch main
git merge feature`);
    expect(transcript.every((e) => !e.error)).toBe(true);
    expect(transcript[3].output).toMatch(/^\[main \(root-commit\) [0-9a-f]{7}\] Initial commit/);
    expect(transcript[8].output).toMatch(/Fast-forward/);
    expect(repo.branches.get("main")).toBe(repo.branches.get("feature"));
  });

  it("is deterministic: the same script gives the same commit ids", () => {
    const script = 'git init\necho a > a\ngit add .\ngit commit -m "A"';
    expect(sim(script).repo.headId()).toBe(sim(script).repo.headId());
  });

  it("stops a three-way merge on conflicting lines and writes conflict markers", () => {
    const { repo, last } = sim(`git init
printf "a\\nb\\nc\\n" > f.txt
git add . && git commit -m "Base"
git switch -c other
sed -i 's/b/theirs/' f.txt && git commit -am "Theirs"
git switch main
sed -i 's/b/ours/' f.txt && git commit -am "Ours"
git merge other`);
    expect(last.error).toBe(true);
    expect(last.output).toMatch(/CONFLICT \(content\): Merge conflict in f.txt/);
    expect(repo.work["f.txt"]).toBe("a\n<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> other\nc\n");
    expect(repo.op?.kind).toBe("merge");
    expect(runLine(repo, "git commit --no-edit").output).toMatch(/unmerged files/);
    runLine(repo, 'echo "resolved" > f.txt');
    runLine(repo, "git add f.txt");
    expect(runLine(repo, "git commit --no-edit").error).toBe(false);
    expect(repo.commit(repo.headId()!).parents).toHaveLength(2);
    expect(repo.op).toBeNull();
  });

  it("merges non-overlapping edits of one file cleanly (diff3)", () => {
    const merged = merge3(["a", "b", "c", "d"], ["A", "b", "c", "d"], ["a", "b", "c", "D"], "HEAD", "x");
    expect(merged).toEqual({ lines: ["A", "b", "c", "D"], conflict: false });
  });

  it("rebases, resets and recovers through the reflog", () => {
    const { repo, transcript } = sim(`git init
echo 1 > a && git add . && git commit -m "One"
git switch -c f
echo 2 > b && git add . && git commit -m "Two"
git switch main
echo 3 > c && git add . && git commit -m "Three"
git switch f
git rebase main
git reset --hard HEAD~1
git reset --hard HEAD@{1}`);
    expect(transcript.filter((e) => e.error)).toEqual([]);
    const subjects = repo.revList([repo.headId()!]).map((c) => c.message);
    expect(subjects).toEqual(["Two", "Three", "One"]);
  });

  it("follows git-flow: release finish merges into main, tags and back-merges the tag", () => {
    const { repo, transcript } = sim(`git init
echo v > VERSION && git add . && git commit -m "Initial commit"
git flow init -d
git flow release start 1.0.0
echo 1.0.0 > VERSION && git commit -am "Bump"
git flow release finish -m "Release 1.0.0" 1.0.0`);
    expect(transcript.filter((e) => e.error)).toEqual([]);
    expect(repo.currentBranch()).toBe("develop");
    expect(repo.tags.get("1.0.0")?.annotated?.message).toBe("Release 1.0.0");
    expect(repo.commit(repo.branches.get("main")!).message).toBe("Merge branch 'release/1.0.0'");
    expect(repo.commit(repo.branches.get("develop")!).message).toBe("Merge tag '1.0.0' into develop");
    expect(repo.branches.has("release/1.0.0")).toBe(false);
  });

  it("rejects a push when a teammate pushed first, and pull --rebase fixes it", () => {
    const { repo, transcript } = sim(`teammate commit main "Initial commit" a.txt=1 --remote https://example.test/r.git
git clone https://example.test/r.git
echo mine > m.txt && git add . && git commit -m "Mine"
teammate commit main "Theirs" t.txt=2
git push
git pull --rebase
git push`);
    expect(transcript[4].error).toBe(true);
    expect(transcript[4].output).toMatch(/\[rejected\].*fetch first/);
    expect(transcript[6].error).toBe(false);
    expect(repo.servers.get("https://example.test/r.git")!.branches.get("main")).toBe(repo.headId());
  });

  it("honours .gitignore for untracked files only", () => {
    const { repo } = sim(`git init
echo x > app.log
git add . && git commit -m "Init"
printf "*.log\\nbuild/\\n" > .gitignore
echo y > build/out.js
echo z > other.txt`);
    const status = runLine(repo, "git status -s").output;
    expect(status).toContain("?? .gitignore");
    expect(status).toContain("?? other.txt");
    expect(status).not.toContain("build/out.js");
    // app.log is tracked, so ignoring it changes nothing
    runLine(repo, "echo changed > app.log");
    expect(runLine(repo, "git status -s").output).toContain(" M app.log");
  });

  it("numbers commits canonically: creation order doesn't change the snapshot", () => {
    const a = runGitPractice("", `git init
echo 0 > r && git add . && git commit -m "Root"
git switch -c x && echo 1 > x && git add . && git commit -m "X"
git switch main && git switch -c y && echo 2 > y && git add . && git commit -m "Y"
git switch main`).output;
    const b = runGitPractice("", `git init
echo 0 > r && git add . && git commit -m "Root"
git switch -c y && echo 2 > y && git add . && git commit -m "Y"
git switch main && git switch -c x && echo 1 > x && git add . && git commit -m "X"
git switch main`).output;
    expect(a).toBe(b);
  });

  it("explains the missing editor instead of hanging", () => {
    const { last } = sim("git init\necho a > a\ngit add .\ngit commit");
    expect(last.error).toBe(true);
    expect(last.output).toMatch(/-m/);
  });

  it("snapshots an empty folder", () => {
    expect(snapshot(newRepo())).toBe("not a git repository\nfiles:");
  });
});

describe("Git practices", () => {
  const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
    modules.flatMap((m) => m.slides).flatMap((s) => (s.kind === "practice" && s.language === "git" ? [{ course, slide: s }] : [])),
  );

  it("exist", () => {
    expect(practices.length).toBeGreaterThan(20);
  });

  it.each(practices.map((p) => [`${p.course}/${p.slide.slug}`, p.slide] as const))("%s: the solution passes and the starter doesn't", (_, slide) => {
    if (slide.kind !== "practice") return;
    const { problems } = checkGitPractice(slide.setup ?? "", slide.solution, slide.starter, slide.expectedOutput);
    expect(problems).toEqual([]);
  });
});
