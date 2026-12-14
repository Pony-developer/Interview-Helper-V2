"use client";

import { useEffect, useState } from "react";

/**
 * A pocket map of the route for the sticky sidebar: one numbered chip per stage, the stage in the
 * middle of the screen lit gold, and its title under the chips. The chips jump to `#stage-N`.
 */
export function RouteNav({ label, titles }: { label: string; titles: string[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const nodes = titles.map((_, i) => document.getElementById(`stage-${i + 1}`)).filter((n): n is HTMLElement => !!n);
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(nodes.indexOf(entry.target as HTMLElement));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [titles]);

  const total = titles.length;
  const progress = total > 1 ? active / (total - 1) : 1;

  return (
    <nav aria-label={label}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">{label}</h2>
        <span className="font-mono text-xs tabular-nums text-ink-soft">
          {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-4 h-0.5 overflow-hidden rounded-full bg-paper-3">
        <div
          className="h-full origin-left rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
      <ol className="mt-4 grid grid-cols-8 gap-1.5">
        {titles.map((title, i) => {
          const state = i === active ? "active" : i < active ? "done" : "todo";
          return (
            <li key={`${i}-${title}`}>
              <a
                href={`#stage-${i + 1}`}
                title={title}
                aria-current={state === "active" ? "step" : undefined}
                className={`grid aspect-square place-items-center rounded-lg font-mono text-[0.65rem] font-semibold tabular-nums transition-all duration-300 hover:-translate-y-0.5 ${
                  state === "active"
                    ? "scale-110 bg-gold-500 text-forest-950 shadow-[0_4px_14px_rgb(201_162_39/0.45)]"
                    : state === "done"
                      ? "bg-forest-700 text-gold-300"
                      : "bg-paper-2 text-ink-soft ring-1 ring-paper-3 hover:text-forest-700"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </a>
            </li>
          );
        })}
      </ol>
      <p key={active} className="mt-3 min-h-[2.75em] animate-fade font-display text-sm font-bold leading-snug text-forest-700">
        {titles[active]}
      </p>
    </nav>
  );
}
