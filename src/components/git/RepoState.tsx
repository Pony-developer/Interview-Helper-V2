"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { short, type Repo } from "@/lib/git-sim";

type FileState = "conflict" | "staged" | "modified" | "untracked" | "clean" | "deleted";

const stateClass: Record<FileState, string> = {
  conflict: "bg-[#fde2de] text-[#9b2c1f] ring-[#f4a39a]",
  staged: "bg-forest-50 text-forest-700 ring-forest-600/40",
  modified: "bg-gold-100 text-gold-800 ring-gold-600/40",
  deleted: "bg-gold-100 text-gold-800 ring-gold-600/40",
  untracked: "bg-paper-2 text-ink-muted ring-paper-3",
  clean: "bg-white text-ink-soft ring-paper-3",
};

function fileStates(repo: Repo) {
  const head = repo.headTree();
  const paths = [...new Set([...Object.keys(head), ...Object.keys(repo.index), ...Object.keys(repo.work), ...repo.conflicts])].sort();
  return paths.map((p) => {
    const states: FileState[] = [];
    if (repo.conflicts.has(p)) states.push("conflict");
    else {
      if (head[p] !== repo.index[p]) states.push("staged");
      if (p in repo.index && repo.work[p] !== repo.index[p]) states.push(p in repo.work ? "modified" : "deleted");
      if (!(p in repo.index) && p in repo.work) states.push("untracked");
    }
    if (!states.length) states.push("clean");
    return { path: p, states, content: repo.work[p] };
  });
}

/** Branch, operation in progress and every file with its state (committed, staged, modified, untracked, conflict). */
export function RepoState({ repo, version }: { repo: Repo; version: number }) {
  const t = useTranslations("git");
  const [open, setOpen] = useState<string | null>(null);
  void version;
  const files = fileStates(repo);
  const branch = repo.currentBranch();
  const headId = repo.headId();

  return (
    <div className="space-y-4 p-4 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <dt className="text-ink-soft">{t("head")}</dt>
        <dd className="font-mono text-forest-700">
          {!repo.initialized ? t("notARepo") : branch ? `${branch}${headId ? "" : ` (${t("unborn")})`}` : `${t("detached")} ${short(headId ?? "")}`}
        </dd>
        {repo.op ? (
          <>
            <dt className="text-ink-soft">{t("inProgress")}</dt>
            <dd className="font-semibold text-[#9b2c1f]">
              {repo.op.kind}
              {repo.conflicts.size ? ` · ${t("conflicts", { count: repo.conflicts.size })}` : ""}
            </dd>
          </>
        ) : null}
        {repo.stash.length ? (
          <>
            <dt className="text-ink-soft">{t("stash")}</dt>
            <dd className="font-mono">{repo.stash.map((_, k) => `stash@{${k}}`).join(", ")}</dd>
          </>
        ) : null}
        {repo.remotes.size ? (
          <>
            <dt className="text-ink-soft">{t("remotes")}</dt>
            <dd className="font-mono break-all">{[...repo.remotes].map(([n, url]) => `${n} → ${url}`).join(", ")}</dd>
          </>
        ) : null}
      </dl>

      <div>
        <p className="mb-2 font-semibold text-forest-700">{t("files")}</p>
        {files.length === 0 ? <p className="italic text-ink-muted">{t("emptyFolder")}</p> : null}
        <ul className="space-y-1.5">
          {files.map((f) => (
            <li key={f.path}>
              <button
                type="button"
                onClick={() => setOpen(open === f.path ? null : f.path)}
                aria-expanded={open === f.path}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left transition hover:bg-paper"
              >
                <span className="truncate font-mono text-[0.8rem] text-ink">{f.path}</span>
                <span className="ml-auto flex shrink-0 gap-1">
                  {f.states.map((s) => (
                    <span key={s} className={`rounded px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide ring-1 ${stateClass[s]}`}>
                      {t(`state.${s}`)}
                    </span>
                  ))}
                </span>
              </button>
              {open === f.path ? (
                <pre className="mx-2 mt-1 max-h-52 overflow-auto rounded-lg bg-paper px-3 py-2 font-mono text-[0.78rem] leading-relaxed text-ink ring-1 ring-paper-3">
                  {f.content === undefined ? <span className="italic text-ink-muted">{t("deletedFile")}</span> : f.content || <span className="italic text-ink-muted">{t("emptyFile")}</span>}
                </pre>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
