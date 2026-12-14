import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Course } from "@/lib/data/courses";

/**
 * A course as a compact lab specimen tag: the dark card is the ingot, the light card the stamped paper.
 * Sized to sit three or four to a row; the course page lists everything the card only previews.
 * Pure markup; the entrance is a CSS rise on the wrapper so hover transforms on the card stay free.
 */
/** Cards preview the opening topics; the footer shows the total and the course page lists them all. */
const MAX_TOPICS = 3;

export function CourseCard({
  course,
  index,
  dark,
  topicsLabel,
  topicCount,
  openLabel,
}: {
  course: Course;
  index: number;
  dark: boolean;
  topicsLabel: string;
  topicCount: string;
  openLabel: string;
}) {
  const number = String(index + 1).padStart(2, "0");

  return (
    <div className="animate-rise" style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}>
      <article
        className={`group relative flex h-full flex-col overflow-hidden rounded-xl p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 ${
          dark ? "bg-forest-900 text-white shadow-lift" : "bg-paper-2 text-ink ring-1 ring-paper-3 hover:shadow-lift"
        }`}
        style={
          dark
            ? {
                backgroundImage:
                  "radial-gradient(14rem 9rem at 100% 0%, rgb(201 162 39 / 0.22), transparent 65%), radial-gradient(14rem 14rem at 0% 115%, rgb(17 112 79 / 0.55), transparent 60%)",
              }
            : undefined
        }
      >
        <div className="relative flex items-center gap-3">
          <span
            className={`font-mono text-[0.7rem] font-semibold tabular-nums tracking-wider ${
              dark ? "text-gold-300" : "text-gold-700"
            }`}
          >
            №{number}
          </span>
          <div className="gold-rule flex-1 origin-left scale-x-[0.35] transition-transform duration-500 group-hover:scale-x-100" />
        </div>

        <div className="relative mt-3 flex flex-1 flex-col">
          <h2
            className={`min-h-[2.75em] font-display text-lg font-extrabold leading-snug text-balance ${dark ? "text-white" : "text-forest-700"}`}
          >
            <Link href={`/courses/${course.slug}`} className="rounded-lg after:absolute after:inset-0 after:content-['']">
              {course.title}
            </Link>
          </h2>
          <p className={`mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed ${dark ? "text-forest-100" : "text-ink-muted"}`}>
            {course.summary}
          </p>

          <h3
            className={`mt-4 text-[0.625rem] font-semibold uppercase tracking-[0.2em] ${dark ? "text-gold-300" : "text-gold-700"}`}
          >
            {topicsLabel}
          </h3>
          <ol className="mt-1.5 flex-1 list-none">
            {course.topics.slice(0, MAX_TOPICS).map((topic, i) => (
              <li
                key={topic}
                className={`flex items-baseline gap-2.5 border-t py-1.5 text-[0.8125rem] ${dark ? "border-white/10" : "border-paper-3"}`}
              >
                <span className={`font-mono text-[0.65rem] tabular-nums ${dark ? "text-gold-300/80" : "text-forest-700/70"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="line-clamp-1 leading-snug">{topic}</span>
              </li>
            ))}
          </ol>

          <div
            className={`mt-3 flex items-center justify-between gap-3 border-t pt-3 text-xs font-semibold ${
              dark ? "border-white/10 text-forest-200" : "border-paper-3 text-ink-soft"
            }`}
          >
            <span>{topicCount}</span>
            <span aria-hidden className={`inline-flex items-center gap-1.5 ${dark ? "text-gold-300" : "text-forest-700"}`}>
              {openLabel}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
