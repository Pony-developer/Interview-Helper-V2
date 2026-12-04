"use client";

import { GitBranch, FolderTree } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { newRepo, runLine, runScript, type Repo, type TranscriptEntry } from "@/lib/git-sim";
import { GitGraph } from "./GitGraph";
import { GitTerminal } from "./GitTerminal";
import { RepoState } from "./RepoState";

export type GitSession = {
  repo: Repo;
  version: number;
  entries: TranscriptEntry[];
  /** Commands typed since the last reset, in order. */
  commands: string[];
  run: (line: string) => void;
  reset: (commands?: string[]) => void;
};

/** The shell prompt for the repository's current state, like Git Bash: branch and operation in progress. */
export function promptFor(repo: Repo) {
  if (!repo.initialized) return "you@assay:/repo";
  const branch = repo.currentBranch() ?? "HEAD";
  return `you@assay:/repo (${branch}${repo.op ? `|${repo.op.kind.toUpperCase()}` : ""})`;
}

/** Runs one line and remembers the prompt it was typed at. */
function runAt(repo: Repo, line: string): TranscriptEntry {
  const prompt = promptFor(repo);
  return { ...runLine(repo, line), prompt };
}

function build(setup: string, commands: string[]) {
  const repo = newRepo();
  runScript(repo, setup);
  let entries: TranscriptEntry[] = [];
  for (const c of commands) {
    const e = runAt(repo, c);
    entries = e.clear ? [] : [...entries, e];
  }
  return { repo, entries };
}

/** A simulated repository built from `setup`, plus the commands typed into it. */
export function useGitSession(setup: string, initialCommands: string[] = []): GitSession {
  const [state, setState] = useState(() => ({ ...build(setup, initialCommands), commands: initialCommands, version: 0 }));

  // The repository is mutable: commands run here, outside any state updater (StrictMode may call
  // updaters twice), and the new version number makes the views re-render.
  const run = useCallback(
    (line: string) => {
      const e = runAt(state.repo, line);
      setState((s) => ({
        ...s,
        entries: e.clear ? [] : [...s.entries, e],
        commands: e.clear ? s.commands : [...s.commands, line],
        version: s.version + 1,
      }));
    },
    [state.repo],
  );

  const reset = useCallback(
    (commands: string[] = []) => {
      const next = build(setup, commands);
      setState((s) => ({ ...next, commands, version: s.version + 1 }));
    },
    [setup],
  );

  return { ...state, run, reset };
}

/** Terminal on the left, the commit graph and the working tree on the right. */
export function GitWorkbench({ session, prompt, terminalHeight = "26rem", autoFocus }: { session: GitSession; prompt?: string; terminalHeight?: string; autoFocus?: boolean }) {
  const t = useTranslations("git");
  const [tab, setTab] = useState<"graph" | "files">("graph");
  const promptText = prompt ?? promptFor(session.repo);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <GitTerminal entries={session.entries} onRun={session.run} prompt={promptText} height={terminalHeight} autoFocus={autoFocus} />
      <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-paper-3">
        <div role="tablist" aria-label={t("views")} className="flex border-b border-paper-3">
          {(
            [
              ["graph", GitBranch, t("graphTab")],
              ["files", FolderTree, t("filesTab")],
            ] as const
          ).map(([key, Icon, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold transition ${
                tab === key ? "border-b-2 border-gold-500 text-forest-700" : "text-ink-muted hover:text-forest-700"
              }`}
            >
              <Icon aria-hidden className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="overflow-auto py-2" style={{ maxHeight: `calc(${terminalHeight} + 3rem)` }} role="tabpanel">
          {tab === "graph" ? <GitGraph repo={session.repo} version={session.version} /> : <RepoState repo={session.repo} version={session.version} />}
        </div>
      </div>
    </div>
  );
}
