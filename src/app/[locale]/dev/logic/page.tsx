import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Link } from "@/i18n/navigation";
import { LogicShowcase } from "./LogicShowcase";

/** Development-only preview of every logic practice playground (no sign-in, nothing saved). */
export default function DevLogicPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-light">
        <PageHero eyebrow="Dev preview" title="Logic playgrounds" intro="One short section of every playground. Checked in the browser; nothing is saved." />
        <div className="mx-auto max-w-4xl space-y-6 px-5 py-14 sm:px-8">
          <p className="text-sm text-ink-muted">
            The admin editor on the same exercise: <Link href="/dev/logic/editor" className="font-semibold text-forest-700 underline">exercise editor</Link>.
          </p>
          <LogicShowcase />
        </div>
      </main>
    </>
  );
}
