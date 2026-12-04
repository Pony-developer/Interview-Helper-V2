/**
 * `git flow` (the AVH edition's behaviour) on top of the simulator's porcelain:
 *   feature / bugfix  start from develop, finish into develop (fast-forward when it is one commit);
 *   release           start from develop, finish into main with a tag, tag back-merged into develop;
 *   hotfix            start from main, finish like a release (into the open release branch if any).
 * Every finish step is skipped when already done, so after a conflict you resolve, commit and
 * simply run the same finish command again.
 */
import { runGit } from "./commands";
import { fail, GitError, type Repo } from "./repo";

type Kind = "feature" | "bugfix" | "release" | "hotfix" | "support";
const KINDS: Kind[] = ["feature", "bugfix", "release", "hotfix", "support"];

const prefix = (repo: Repo, kind: Kind) => repo.config.get(`gitflow.prefix.${kind}`) ?? `${kind}/`;
const tagPrefix = (repo: Repo) => repo.config.get("gitflow.prefix.versiontag") ?? "";

export const FLOW_HELP = `usage: git flow <subcommand>

Available subcommands are:
   init      Initialize a new git repo with support for the branching model.
   feature   Manage your feature branches.
   bugfix    Manage your bugfix branches.
   release   Manage your release branches.
   hotfix    Manage your hotfix branches.
   support   Manage your support branches.

Try 'git flow <subcommand> help' for details.`;

function init(repo: Repo, args: string[]) {
  const force = args.includes("-f");
  if (repo.flow && !force) return "Already initialized for gitflow.\nTo force reinitialization, use: git flow init -f";
  repo.requireRepo();
  const main = repo.branches.has("main") ? "main" : repo.branches.has("master") ? "master" : "main";
  const out: string[] = [];
  if (!repo.branches.has(main)) {
    // git-flow creates an empty initial commit when the repository has none.
    const c = repo.newCommit([], {}, "Initial commit");
    repo.branches.set(main, c.id);
    repo.head = { branch: main };
    repo.log(c.id, "commit (initial): Initial commit");
  }
  if (!repo.branches.has("develop")) repo.branches.set("develop", repo.branches.get(main)!);
  repo.flow = { main, develop: "develop" };
  out.push(
    args.includes("-d") ? "Using default branch names." : "(simulator: no prompts, the default answers are used)",
    "",
    "Which branch should be used for bringing forth production releases?",
    `   - ${main}`,
    `Branch name for production releases: [${main}]`,
    'Branch name for "next release" development: [develop]',
    "",
    "How to name your supporting branch prefixes?",
    "Feature branches? [feature/]",
    "Bugfix branches? [bugfix/]",
    "Release branches? [release/]",
    "Hotfix branches? [hotfix/]",
    "Support branches? [support/]",
    `Version tag prefix? [${tagPrefix(repo)}]`,
    "Hooks and filters directory? [/repo/.git/hooks]",
  );
  if (repo.currentBranch() !== "develop") runGit(repo, ["switch", "develop"]);
  return out.join("\n");
}

function existing(repo: Repo, kind: Kind) {
  return [...repo.branches.keys()].filter((b) => b.startsWith(prefix(repo, kind))).sort();
}

function list(repo: Repo, kind: Kind) {
  const names = existing(repo, kind);
  if (!names.length)
    return `No ${kind} branches exist.\n\nYou can start a new ${kind} branch:\n\n    git flow ${kind} start <name>${kind === "feature" || kind === "bugfix" ? " [<base>]" : ""}`;
  const current = repo.currentBranch();
  return names.map((b) => `${b === current ? "*" : " "} ${b.slice(prefix(repo, kind).length)}`).join("\n");
}

function start(repo: Repo, kind: Kind, args: string[]) {
  const [name, base] = args.filter((a) => !a.startsWith("-"));
  if (!name) fail(`Missing argument <${kind === "release" || kind === "hotfix" ? "version" : "name"}>`);
  const flow = repo.flow!;
  const branch = `${prefix(repo, kind)}${name}`;
  if (kind === "release" || kind === "hotfix") {
    const open = existing(repo, kind);
    if (open.length) fail(`There is an existing ${kind} branch '${open[0]}'. Finish that one first.`);
    if (repo.tags.has(`${tagPrefix(repo)}${name}`)) fail(`Tag '${tagPrefix(repo)}${name}' already exists. Pick another name.`);
  }
  if (repo.branches.has(branch)) fail(`Branch '${branch}' already exists. Pick another name.`);
  const from = base ?? (kind === "hotfix" || kind === "support" ? flow.main : flow.develop);
  const switched = runGit(repo, ["switch", "-c", branch, from]);
  const next =
    kind === "release"
      ? `Follow-up actions:\n- Bump the version number now!\n- Start committing last-minute fixes in preparing your release\n- When done, run:\n\n     git flow release finish '${name}'`
      : kind === "hotfix"
        ? `Follow-up actions:\n- Start committing your hot fixes\n- Bump the version number now!\n- When done, run:\n\n     git flow hotfix finish '${name}'`
        : `Now, start committing on your ${kind}. When done, use:\n\n     git flow ${kind} finish ${name}`;
  return `${switched}\n\nSummary of actions:\n- A new branch '${branch}' was created, based on '${from}'\n- You are now on branch '${branch}'\n\n${next}`;
}

/** Runs a git command; on failure adds how to resume the finish. */
function step(repo: Repo, args: string[], resume: string) {
  try {
    return runGit(repo, args);
  } catch (e) {
    if (e instanceof GitError && repo.conflicts.size)
      throw new GitError(
        `${e.message}\nThere were merge conflicts. To resolve the merge conflict manually, use:\n    git mergetool  (or edit the files)\n    git add <files> && git commit\n\nYou can then complete the finish by running it again:\n    ${resume}`,
        e.output,
      );
    throw e;
  }
}

function nameFor(repo: Repo, kind: Kind, args: string[]) {
  const positional = args.filter((a, i) => !a.startsWith("-") && !(i > 0 && args[i - 1] === "-m"));
  if (positional[0]) return positional[0];
  const current = repo.currentBranch();
  if (current?.startsWith(prefix(repo, kind))) return current.slice(prefix(repo, kind).length);
  return fail(`Missing argument <name>: run 'git flow ${kind} finish <name>'`);
}

function finish(repo: Repo, kind: Kind, args: string[]) {
  const flow = repo.flow!;
  const name = nameFor(repo, kind, args);
  const branch = `${prefix(repo, kind)}${name}`;
  const tip = repo.branches.get(branch);
  if (!tip) fail(`Branch '${branch}' does not exist and is required.`);
  const keep = args.includes("-k") || args.includes("--keep");
  const resume = `git flow ${kind} finish ${args.join(" ")}`.trim();
  const out: string[] = [];
  const summary: string[] = [];

  if (repo.op || repo.conflicts.size) fail("fatal: Merge conflicts not resolved yet, use:\n    git add <files> && git commit\nthen run the finish again.");
  if (repo.dirtyPaths().size) fail("fatal: Working tree contains unstaged changes. Aborting.");

  if (kind === "feature" || kind === "bugfix") {
    if (repo.currentBranch() !== flow.develop) out.push(step(repo, ["switch", flow.develop], resume));
    if (!repo.isAncestor(tip!, repo.branches.get(flow.develop)!)) {
      const single = repo.revList([tip!], [repo.branches.get(flow.develop)!]).length === 1;
      const ff = single && !args.includes("--no-ff");
      out.push(step(repo, ["merge", ff ? "--ff" : "--no-ff", branch], resume));
    }
    summary.push(`- The ${kind} branch '${branch}' was merged into '${flow.develop}'`);
  } else {
    // release, hotfix (support branches have no finish in git-flow)
    if (kind === "support") fail("git flow support has no finish: support branches live forever");
    const msgAt = args.indexOf("-m");
    const tagMessage = msgAt >= 0 ? args[msgAt + 1] : undefined;
    const noTag = args.includes("-n") || args.includes("--notag");
    const tagName = `${tagPrefix(repo)}${name}`;

    if (!repo.isAncestor(tip!, repo.branches.get(flow.main)!)) {
      if (repo.currentBranch() !== flow.main) out.push(step(repo, ["switch", flow.main], resume));
      out.push(step(repo, ["merge", "--no-ff", branch], resume));
    }
    summary.push(`- ${kind === "release" ? "Release" : "Hotfix"} branch '${branch}' has been merged into '${flow.main}'`);
    if (!noTag && !repo.tags.has(tagName)) {
      if (repo.currentBranch() !== flow.main) out.push(step(repo, ["switch", flow.main], resume));
      out.push(step(repo, ["tag", "-a", tagName, "-m", tagMessage ?? tagName], resume));
      summary.push(`- The ${kind} was tagged '${tagName}'`);
    }
    const openRelease = kind === "hotfix" ? existing(repo, "release")[0] : undefined;
    const backInto = openRelease ?? flow.develop;
    const backFrom = !noTag && repo.tags.has(tagName) ? tagName : flow.main;
    if (!repo.isAncestor(repo.resolve(backFrom), repo.branches.get(backInto)!)) {
      if (repo.currentBranch() !== backInto) out.push(step(repo, ["switch", backInto], resume));
      out.push(step(repo, ["merge", "--no-ff", backFrom], resume));
    }
    summary.push(
      backFrom === tagName
        ? `- ${kind === "release" ? "Release" : "Hotfix"} tag '${tagName}' has been back-merged into '${backInto}'`
        : `- '${flow.main}' has been back-merged into '${backInto}'`,
    );
  }

  if (repo.currentBranch() !== flow.develop) out.push(step(repo, ["switch", flow.develop], resume));
  if (!keep) {
    out.push(step(repo, ["branch", "-d", branch], resume));
    summary.push(`- ${kind[0].toUpperCase()}${kind.slice(1)} branch '${branch}' has been locally deleted`);
  } else summary.push(`- ${kind[0].toUpperCase()}${kind.slice(1)} branch '${branch}' is still locally available`);
  summary.push(`- You are now on branch '${repo.currentBranch()}'`);
  return [...out.filter(Boolean), "", "Summary of actions:", ...summary].join("\n");
}

export function gitFlow(repo: Repo, args: string[]): string {
  const [sub, action = "list", ...rest] = args;
  if (!sub || sub === "help" || sub === "-h") return FLOW_HELP;
  if (sub === "version") return "1.12.3 (AVH Edition, simulated)";
  if (sub === "init") return init(repo, args.slice(1));
  if (!repo.flow) fail("fatal: Not a gitflow-enabled repo yet. Please run 'git flow init' first.");
  if (!KINDS.includes(sub as Kind)) fail(`git flow: unknown subcommand '${sub}'\n\n${FLOW_HELP}`);
  const kind = sub as Kind;
  switch (action) {
    case "list":
      return list(repo, kind);
    case "start":
      return start(repo, kind, rest);
    case "finish":
      return finish(repo, kind, rest);
    case "publish": {
      const name = rest[0] ?? repo.currentBranch()?.slice(prefix(repo, kind).length);
      return runGit(repo, ["push", "-u", "origin", `${prefix(repo, kind)}${name}`]);
    }
    case "delete": {
      const name = rest.find((a) => !a.startsWith("-"));
      if (!name) fail("Missing argument <name>");
      return runGit(repo, ["branch", rest.includes("-f") ? "-D" : "-d", `${prefix(repo, kind)}${name}`]);
    }
    case "checkout":
      return runGit(repo, ["switch", `${prefix(repo, kind)}${rest[0]}`]);
    case "help":
      return `usage: git flow ${kind} [list]\n       git flow ${kind} start <name>\n       git flow ${kind} finish <name>\n       git flow ${kind} publish <name>\n       git flow ${kind} delete <name>`;
    default:
      return fail(`git flow ${kind}: unknown action '${action}'`);
  }
}
