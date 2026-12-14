import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { RouteNav } from "@/components/paths/RouteNav";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { PillLink } from "@/components/ui/PillLink";
import { toLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { getPath, pathSlugs, type PathStage } from "@/lib/data/paths";
import { publicPageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return pathSlugs().map((path) => ({ path }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/paths/[path]">): Promise<Metadata> {
  const { path: slug, locale: raw } = await params;
  const locale = toLocale(raw);
  const path = await getPath(slug, locale);
  if (!path) return {};
  return {
    title: path.title,
    ...publicPageMetadata({ path: `/paths/${slug}`, locale, title: path.title, description: path.summary }),
  };
}

export default async function PathPage({ params }: PageProps<"/[locale]/paths/[path]">) {
  const { path: slug, locale: raw } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const path = await getPath(slug, locale);
  if (!path) notFound();

  const t = await getTranslations({ locale, namespace: "path" });
  const tp = await getTranslations({ locale, namespace: "paths" });
  const totals = {
    modules: path.stages.reduce((n, s) => n + s.modules.length, 0),
    lessons: path.stages.reduce((n, s) => n + s.lessons, 0),
    practice: path.stages.reduce((n, s) => n + s.practice, 0),
  };
  const practiceHref = `/practice?skills=${path.practiceSkills.join(",")}`;
  const first = path.stages[0];

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="on-light focus:outline-none">
        <PageHero eyebrow={t("eyebrow")} title={path.title} intro={path.summary}>
          <ul className="mt-9 flex animate-rise flex-wrap gap-x-8 gap-y-3 font-mono text-sm uppercase tracking-[0.12em] text-forest-200 [animation-delay:160ms]">
            <li>{tp("courseCount", { count: path.stages.length })}</li>
            <li>{tp("moduleCount", { count: totals.modules })}</li>
            <li>{tp("lessonCount", { count: totals.lessons })}</li>
            <li>{tp("practiceCount", { count: totals.practice })}</li>
          </ul>
          <div className="mt-10 flex animate-rise flex-wrap items-center gap-4 [animation-delay:220ms]">
            {first ? <PillLink href={`/courses/${first.course.slug}`}>{t("start")}</PillLink> : null}
            <Link
              href="/paths"
              className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-forest-100 hover:text-white"
            >
              <ArrowLeft aria-hidden className="h-4 w-4" />
              {t("allPaths")}
            </Link>
          </div>
        </PageHero>

        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16 lg:py-20">
          {/* Outcomes scroll away with the page; the route map below them stays pinned while the stages scroll. */}
          <aside>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">{t("outcomes")}</h2>
            <div className="gold-rule mt-4 w-16" />
            <ul className="mt-5 space-y-3.5">
              {path.outcomes.map((o) => (
                <li key={o} className="flex gap-3 text-sm leading-relaxed text-ink-muted">
                  <span className="mt-0.5 grid h-[1.125rem] w-[1.125rem] shrink-0 place-items-center rounded-full bg-forest-700 text-white">
                    <Check aria-hidden className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  {o}
                </li>
              ))}
            </ul>
            {path.stages.length > 0 ? (
              <div className="mt-10 rounded-2xl bg-paper/90 lg:sticky lg:top-28 lg:-mx-4 lg:p-4 lg:backdrop-blur">
                <RouteNav label={t("route")} titles={path.stages.map((s) => s.course.title)} />
              </div>
            ) : null}
          </aside>

          <section aria-labelledby="route-title">
            <h2 id="route-title" className="font-display text-3xl font-extrabold text-forest-700 sm:text-4xl">
              {t("route")}
            </h2>

            {path.stages.length === 0 ? (
              <p className="mt-8 rounded-2xl border border-dashed border-paper-3 p-8 text-ink-muted">{t("stagesMissing")}</p>
            ) : (
              <ol className="route-timeline relative mt-8">
                {/* One vein for the whole route: a faint track, and a gold fill that follows the scroll down to the destination. */}
                <span aria-hidden className="absolute bottom-10 left-[calc(1.25rem-1px)] top-6 w-0.5 rounded-full bg-forest-700/15 sm:left-[calc(1.5rem-1px)]">
                  <span className="route-fill absolute inset-0 rounded-full bg-gradient-to-b from-gold-500 via-gold-300 to-gold-500" />
                </span>
                {path.stages.map((stage, i) => (
                  <Stage key={stage.course.slug} stage={stage} index={i} t={t} tp={tp} />
                ))}
                <li className="stage-reveal relative pl-14 sm:pl-20">
                  <span aria-hidden className="absolute left-0 top-6 grid h-10 w-10 place-items-center sm:h-12 sm:w-12">
                    <span className="h-5 w-5 rotate-45 bg-gold-500 shadow-[0_0_0_5px_var(--color-paper),0_0_0_7px_rgb(201_162_39/0.35),0_0_28px_rgb(201_162_39/0.6)] sm:h-6 sm:w-6" />
                  </span>
                  <div
                    className="grain relative overflow-hidden rounded-2xl bg-forest-900 p-6 text-white shadow-lift sm:p-8"
                    style={{
                      backgroundImage:
                        "radial-gradient(26rem 14rem at 100% 0%, rgb(201 162 39 / 0.25), transparent 60%), radial-gradient(20rem 20rem at 0% 120%, rgb(17 112 79 / 0.55), transparent 60%)",
                    }}
                  >
                    <div className="relative z-[2] flex flex-wrap items-end justify-between gap-6">
                      <div className="max-w-xl">
                        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-300">{t("destination")}</p>
                        <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{path.title}</h3>
                        <p className="mt-3 leading-relaxed text-forest-100">{t("destinationBody")}</p>
                      </div>
                      <PillLink href={practiceHref}>{t("practise")}</PillLink>
                    </div>
                  </div>
                </li>
              </ol>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<"path">>>;
type TP = Awaited<ReturnType<typeof getTranslations<"paths">>>;

function Stage({ stage, index, t, tp }: { stage: PathStage; index: number; t: T; tp: TP }) {
  const number = String(index + 1).padStart(2, "0");
  const href = `/courses/${stage.course.slug}`;
  const stats = [
    tp("moduleCount", { count: stage.modules.length }),
    tp("lessonCount", { count: stage.lessons }),
    tp("practiceCount", { count: stage.practice }),
  ];

  return (
    <li id={`stage-${index + 1}`} className="stage-reveal relative scroll-mt-32 pb-5 pl-14 sm:pl-20">
      <span
        aria-hidden
        className="stage-node absolute left-0 top-6 z-[1] grid h-10 w-10 place-items-center rounded-full bg-forest-900 font-mono text-xs font-semibold text-gold-300 shadow-[0_0_0_5px_var(--color-paper)] sm:h-12 sm:w-12 sm:text-sm"
      >
        {number}
      </span>

      <article className="group relative overflow-hidden rounded-2xl bg-white p-5 shadow-card ring-1 ring-paper-3 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-6">
        <span
          aria-hidden
          className="stage-ghost pointer-events-none absolute -top-6 right-4 font-display text-[7.5rem] font-extrabold leading-none text-forest-700/[0.05] md:right-52"
        >
          {number}
        </span>

        <div className="relative grid gap-5 md:grid-cols-[minmax(0,1fr)_11rem] md:gap-7">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-700">{t("stage", { number })}</p>
            <h3 className="mt-1.5 font-display text-xl font-extrabold leading-tight text-forest-700 sm:text-2xl">
              <Link href={href} className="rounded-lg hover:underline hover:decoration-gold-500 hover:decoration-2 hover:underline-offset-[6px]">
                {stage.course.title}
              </Link>
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{stage.course.summary}</p>
            <p className="mt-3 border-l-2 border-gold-500 pl-3 text-sm leading-relaxed text-ink">
              <span className="mr-2 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-800">{t("why")}</span>
              {stage.why}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-paper-3 pt-4 md:flex-col md:items-stretch md:justify-between md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 md:flex-col">
              {stats.map((s) => (
                <li key={s} className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-ink-soft">
                  {s}
                </li>
              ))}
            </ul>
            <Link
              href={href}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
            >
              {t("openCourse")}
              <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {stage.modules.length > 0 ? (
          <details className="group/more relative mt-4 border-t border-paper-3 pt-1">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full py-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 hover:text-forest-900 [&::-webkit-details-marker]:hidden">
              <span className="grid h-5 w-5 place-items-center rounded-full border border-forest-700/30 font-mono text-[0.7rem] transition-transform duration-300 group-open/more:rotate-45">
                +
              </span>
              {t("modules")}
              <span className="font-mono text-ink-soft">{stage.modules.length}</span>
            </summary>
            <ol className="mt-1 grid list-none gap-x-6 pb-1 sm:grid-cols-2 lg:grid-cols-3">
              {stage.modules.map((m, i) => (
                <li key={m.slug} className="flex items-baseline gap-2.5 border-t border-paper-3/70 py-1.5 text-[0.8125rem]">
                  <span className="font-mono text-[0.65rem] tabular-nums text-forest-700/70">{String(i + 1).padStart(2, "0")}</span>
                  <span className="leading-snug text-ink">{m.title}</span>
                </li>
              ))}
            </ol>
          </details>
        ) : null}
      </article>
    </li>
  );
}
