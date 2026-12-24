import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import type { PathSummary } from "@/lib/data/paths";

/**
 * A career path as an ore map: a compact header with the copy and the call to action, then the route
 * as a gold vein that runs left to right through each course and wraps row by row down to the role.
 * The route grows sideways, not downwards, so a path with many courses still fits on one screen.
 * Phones are too narrow for side-by-side titles: there the route is a compact vertical list.
 */
export function PathCard({
  path,
  labels,
}: {
  path: PathSummary;
  labels: { route: string; destination: string; open: string; stats: string[] };
}) {
  return (
    <article
      className="grain group relative animate-rise overflow-hidden rounded-[1.75rem] bg-forest-900 text-white shadow-lift"
      style={{
        backgroundImage:
          "radial-gradient(36rem 18rem at 100% 0%, rgb(201 162 39 / 0.2), transparent 60%), radial-gradient(30rem 22rem at 0% 120%, rgb(17 112 79 / 0.6), transparent 60%)",
      }}
    >
      <div className="relative z-[2] p-6 sm:p-8 lg:p-10">
        <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
          <div>
            <div className="gold-rule w-16 transition-[width] duration-500 group-hover:w-32" />
            <h2 className="mt-5 font-display text-3xl font-extrabold leading-[1.05] sm:text-4xl lg:text-5xl">
              <Link href={`/paths/${path.slug}`} className="rounded-lg after:absolute after:inset-0 after:z-[3] after:content-['']">
                {path.title}
              </Link>
            </h2>
            <p className="mt-4 line-clamp-3 max-w-3xl text-[0.9375rem] leading-relaxed text-forest-100 sm:text-base">
              {path.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-white/10 pt-5 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <ul className="flex flex-wrap gap-x-6 gap-y-1.5 lg:flex-col lg:items-end lg:text-right">
              {labels.stats.map((s) => (
                <li key={s} className="font-mono text-xs uppercase tracking-[0.12em] text-forest-200">
                  {s}
                </li>
              ))}
            </ul>
            <span
              aria-hidden
              className="inline-flex w-fit items-center gap-2.5 rounded-full bg-gold-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-forest-950 transition-colors group-hover:bg-gold-300"
            >
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              {labels.open}
            </span>
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-white/10 bg-forest-950/40 p-5 backdrop-blur-[2px] sm:p-6">
          <h3 className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-300">{labels.route}</h3>
          <ol className="mt-5 grid grid-cols-1 sm:grid-cols-3 sm:gap-y-5 lg:grid-cols-4 xl:grid-cols-6">
            {path.courseTitles.map((title, i) => (
              <li key={`${i}-${title}`} className="relative flex min-w-0 gap-3 pb-3 sm:block sm:pb-0">
                <span aria-hidden className="absolute bottom-0 left-[13px] top-7 w-0.5 bg-gradient-to-b from-gold-500 to-gold-500/60 sm:hidden" />
                <div className="flex shrink-0 items-start sm:items-center">
                  <span className="relative z-[1] grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest-900 font-mono text-[0.65rem] font-semibold text-gold-300 ring-2 ring-gold-500">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden
                    className="route-track hidden h-0.5 flex-1 sm:block bg-gradient-to-r from-gold-500 via-gold-300/50 to-gold-500/70"
                    style={{ "--i": i } as CSSProperties}
                  />
                </div>
                <p className="min-w-0 pt-1 font-display text-sm font-bold leading-snug text-white/95 sm:mt-2 sm:pr-4 sm:pt-0">{title}</p>
              </li>
            ))}
            <li className="min-w-0">
              <div className="flex h-7 items-center">
                <span className="grid h-7 w-7 shrink-0 place-items-center">
                  <span className="h-4 w-4 rotate-45 bg-gold-500 shadow-[0_0_0_4px_rgb(201_162_39/0.25),0_0_20px_rgb(201_162_39/0.55)]" />
                </span>
                <span className="ml-3 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-300">
                  {labels.destination}
                </span>
              </div>
              <p className="ml-10 mt-1 font-display text-sm font-bold leading-snug text-gold-100 sm:ml-0 sm:mt-2 sm:pr-4">{path.title}</p>
            </li>
          </ol>
        </section>
      </div>
    </article>
  );
}
