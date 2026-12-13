import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { englishDemo } from "@/lib/english/demo";
import { englishIntermediateModules } from "@content/course-modules/english-intermediate";
import { EditorPlayground } from "./EditorPlayground";

/** Development-only: the admin editor of English exercises on any slide of the course (nothing is saved). */
export default async function DevEnglishEditorPage({ searchParams }: PageProps<"/[locale]/dev/english/editor">) {
  if (process.env.NODE_ENV === "production") notFound();
  const wanted = (await searchParams).slide;
  if (wanted === "demo")
    return (
      <>
        <SiteHeader />
        <main id="main" className="on-light">
          <PageHero eyebrow="Dev preview · admin" title="English exercise editor" intro="Editing the demo: one section of every kind. Nothing is saved." />
          <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
            <EditorPlayground setup={JSON.stringify(englishDemo)} />
          </div>
        </main>
      </>
    );
  const practices = englishIntermediateModules.flatMap((m) => m.slides).filter((s) => s.kind === "practice");
  const slide = practices.find((s) => s.slug === wanted) ?? practices[0];
  if (slide.kind !== "practice") notFound();
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-light">
        <PageHero eyebrow="Dev preview · admin" title="English exercise editor" intro={`Editing “${slide.title.en}” (${slide.slug}). Nothing is saved.`} />
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
          <EditorPlayground key={slide.slug} setup={slide.setup ?? ""} />
        </div>
      </main>
    </>
  );
}
