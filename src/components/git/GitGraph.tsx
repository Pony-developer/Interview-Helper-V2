"use client";

import { useTranslations } from "next-intl";
import { firstLine, graphCommits, layoutGraph, short, type Repo } from "@/lib/git-sim";

const ROW = 30;
const LANE = 18;
const PAD = 14;
const COLORS = ["#11704f", "#a9851a", "#7a3e9d", "#1d4ed8", "#b4235a", "#0f766e", "#b45309"];
const color = (lane: number) => COLORS[lane % COLORS.length];

type Badge = { text: string; kind: "head" | "branch" | "tag" | "remote" | "detached" };

function badgesFor(repo: Repo): Map<string, Badge[]> {
  const out = new Map<string, Badge[]>();
  for (const [id, labels] of repo.decorations()) {
    out.set(
      id,
      labels.map((label) => {
        if (label.startsWith("HEAD -> ")) return { text: label.slice(8), kind: "head" };
        if (label === "HEAD") return { text: "HEAD", kind: "detached" };
        if (label.startsWith("tag: ")) return { text: label.slice(5), kind: "tag" };
        if (repo.tracking.has(label)) return { text: label, kind: "remote" };
        return { text: label, kind: "branch" };
      }),
    );
  }
  return out;
}

const badgeClass: Record<Badge["kind"], string> = {
  head: "bg-gold-500 text-forest-950 ring-gold-500",
  detached: "bg-[#f4a39a] text-forest-950 ring-[#f4a39a]",
  branch: "bg-forest-50 text-forest-700 ring-forest-600/40",
  tag: "bg-gold-100 text-gold-800 ring-gold-600/40",
  remote: "bg-paper-2 text-ink-muted ring-paper-3",
};

/** The repository's history as a lane graph with branch, tag and HEAD labels (like `git log --graph --all`). */
export function GitGraph({ repo, version, emptyLabel }: { repo: Repo; version: number; emptyLabel?: string }) {
  const t = useTranslations("git");
  void version; // the parent bumps it after every command, so the graph re-renders from the mutable repo
  const commits = graphCommits(repo);
  if (!commits.length)
    return <p className="px-4 py-6 text-sm italic text-ink-muted">{emptyLabel ?? (repo.initialized ? t("noCommits") : t("notARepo"))}</p>;

  const { rows, width } = layoutGraph(commits.map((c) => ({ id: c.id, parents: c.parents })));
  const byId = new Map(commits.map((c) => [c.id, c]));
  const badges = badgesFor(repo);
  const headId = repo.headId();
  const svgWidth = PAD * 2 + (width - 1) * LANE;
  const x = (lane: number) => PAD + lane * LANE;
  const y = (row: number) => ROW / 2 + row * ROW;

  return (
    <div className="relative overflow-x-auto" role="img" aria-label={t("graphLabel", { count: commits.length })}>
      <svg width={svgWidth} height={rows.length * ROW} className="absolute left-0 top-0" aria-hidden>
        {rows.map((row, r) =>
          r < rows.length - 1
            ? row.edges.map((e, k) => {
                const x1 = x(e.from);
                const x2 = x(e.to);
                const y1 = y(r);
                const y2 = y(r + 1);
                const d = x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}C${x1} ${y1 + ROW * 0.6} ${x2} ${y2 - ROW * 0.6} ${x2} ${y2}`;
                return <path key={`${r}-${k}`} d={d} stroke={color(e.lane)} strokeWidth={2} fill="none" strokeLinecap="round" />;
              })
            : null,
        )}
        {rows.map((row, r) => {
          const c = byId.get(row.id)!;
          const isHead = row.id === headId;
          return (
            <g key={row.id}>
              {isHead ? <circle cx={x(row.lane)} cy={y(r)} r={8.5} fill="none" stroke="#c9a227" strokeWidth={2} /> : null}
              <circle
                cx={x(row.lane)}
                cy={y(r)}
                r={c.parents.length > 1 ? 4.5 : 5.5}
                fill={c.parents.length > 1 ? "#fff" : color(row.lane)}
                stroke={color(row.lane)}
                strokeWidth={c.parents.length > 1 ? 3 : 0}
              />
            </g>
          );
        })}
      </svg>
      <ol className="relative" style={{ paddingLeft: svgWidth + 4 }}>
        {rows.map((row) => {
          const c = byId.get(row.id)!;
          return (
            <li key={row.id} className="flex items-center gap-2 whitespace-nowrap pr-4 text-[0.8rem]" style={{ height: ROW }} title={`${c.id}\n${c.author}\n\n${c.message}`}>
              <code className="font-mono text-[0.72rem] text-ink-soft">{short(c.id)}</code>
              {(badges.get(row.id) ?? []).map((b) => (
                <span key={b.text + b.kind} className={`rounded-md px-1.5 py-0.5 font-mono text-[0.68rem] font-semibold ring-1 ${badgeClass[b.kind]}`}>
                  {b.kind === "head" ? `HEAD → ${b.text}` : b.kind === "tag" ? `🏷 ${b.text}` : b.text}
                </span>
              ))}
              <span className="truncate text-ink">{firstLine(c.message)}</span>
              {c.author.startsWith("Teammate") ? <span className="text-[0.68rem] italic text-ink-soft">({t("teammate")})</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
