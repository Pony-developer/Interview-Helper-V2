import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Link } from "@/i18n/navigation";
import { EnglishShowcase } from "./EnglishShowcase";

/** Development-only preview of every English practice playground (no sign-in, nothing saved). */
export default function DevEnglishPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-light">
        <PageHero eyebrow="Dev preview" title="English playgrounds" intro="One short section of every playground. Checked in the browser; nothing is saved." />
        <div className="mx-auto max-w-4xl space-y-6 px-5 py-14 sm:px-8">
          <p className="text-sm text-ink-muted">
            The planned course and where each playground is used: <Link href="/dev/english/course" className="font-semibold text-forest-700 underline">course structure</Link>.
          </p>
          <EnglishShowcase />
        </div>
      </main>
    </>
  );
}
