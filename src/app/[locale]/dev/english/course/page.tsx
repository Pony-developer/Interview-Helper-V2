import { CircleHelp, Dumbbell, FileText } from "lucide-react";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Link } from "@/i18n/navigation";
import { englishIntermediateCourse, englishIntermediatePlan, type PlannedSlide } from "@content/course-modules/english-modules/plan";
import { englishUpperCourse, englishUpperPlan } from "@content/course-modules/english-upper-modules/plan";

const ICONS = { lecture: FileText, practice: Dumbbell, quiz: CircleHelp } as const;

function Slide({ slide, locale }: { slide: PlannedSlide; locale: "en" | "uk" }) {
  const Icon = ICONS[slide.kind];
  return (
    <li className="flex gap-3 border-t border-paper-3 py-2.5 first:border-t-0">
      <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${slide.kind === "practice" ? "text-gold-600" : "text-forest-700"}`} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">
          {slide.title[locale]} <span className="font-mono text-xs font-normal text-ink-soft">{slide.slug}</span>
        </p>
        {slide.kind === "lecture" ? (
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-ink-muted">
            {slide.covers.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-0.5 text-sm text-ink-muted">{slide.focus}</p>
        )}
        {slide.kind === "practice" ? (
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            {slide.playgrounds.map((p) => (
              <span key={p} className="rounded-full bg-forest-100 px-2 py-0.5 font-mono text-[0.7rem] text-forest-800">
                {p}
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </li>
  );
}

/** Development-only view of the planned English course: modules, slides and the playgrounds each practice uses. */
export default async function DevEnglishCoursePage({ params, searchParams }: PageProps<"/[locale]/dev/english/course">) {
  if (process.env.NODE_ENV === "production") notFound();
  const locale = (await params).locale === "uk" ? "uk" : "en";
  // ?course=upper shows the upper-intermediate plan.
  const upper = (await searchParams).course === "upper";
  const englishIntermediateCourseShown = upper ? englishUpperCourse : englishIntermediateCourse;
  const planShown = upper ? englishUpperPlan : englishIntermediatePlan;
  const slides = planShown.flatMap((m) => m.slides);
  const count = (k: PlannedSlide["kind"]) => slides.filter((s) => s.kind === k).length;
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-light">
        <PageHero eyebrow="Dev preview · course plan" title={englishIntermediateCourseShown.title[locale]} intro={englishIntermediateCourseShown.summary[locale]} />
        <div className="mx-auto max-w-4xl space-y-6 px-5 py-14 sm:px-8">
          <p className="text-sm text-ink-muted">
            {planShown.length} modules · {count("lecture")} lectures · {count("practice")} practices · {count("quiz")} quizzes. Nothing is written yet;
            this is the structure only. <Link href="/dev/english" className="font-semibold text-forest-700 underline">Try the playgrounds</Link>.
          </p>
          <ol className="space-y-5">
            {planShown.map((m, i) => (
              <li key={m.slug} className="rounded-3xl bg-white px-6 py-5 shadow-card ring-1 ring-paper-3">
                <header className="mb-2">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-gold-700">
                    Module {i} · {m.slug}
                  </p>
                  <h2 className="text-lg font-bold text-forest-950">{m.title[locale]}</h2>
                  <p className="text-sm text-ink-muted">{m.goal[locale]}</p>
                </header>
                <ol>
                  {m.slides.map((s) => (
                    <Slide key={s.slug} slide={s} locale={locale} />
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </>
  );
}
