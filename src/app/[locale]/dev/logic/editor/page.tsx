import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { logicDemo } from "@/lib/logic/demo";
import { logicModules } from "@content/course-modules/logic-thinking";
import { EditorPlayground } from "./EditorPlayground";

/** Development-only: the admin editor on the demo exercise, or on a practice of the course (?slide=…). Nothing is saved. */
export default async function DevLogicEditorPage({ searchParams }: PageProps<"/[locale]/dev/logic/editor">) {
  if (process.env.NODE_ENV === "production") notFound();
  const wanted = (await searchParams).slide;
  const slide = logicModules.flatMap((m) => m.slides).find((s) => s.slug === wanted);
  const setup = slide?.kind === "practice" && slide.language === "logic" ? (slide.setup ?? "") : JSON.stringify(logicDemo);
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-light">
        <PageHero eyebrow="Dev preview · admin" title="Logic exercise editor" intro={`Editing ${slide ? `“${slide.title.en}”` : "the demo: one section of every kind"}. Nothing is saved.`} />
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
          <EditorPlayground key={slide?.slug ?? "demo"} setup={setup} />
        </div>
      </main>
    </>
  );
}
