import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LogicPlayground } from "@/components/logic/LogicPlayground";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { toLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { publicPageMetadata } from "@/lib/seo";

type Cheat = { code: string; en: string; uk: string };

const CHEATS: Record<"symbols" | "laws" | "inference" | "fallacies" | "quantifiers", Cheat[]> = {
  symbols: [
    { code: "!p   ¬p   not p", en: "not p", uk: "не p" },
    { code: "p && q   p ∧ q", en: "p and q", uk: "p і q" },
    { code: "p || q   p ∨ q", en: "p or q, or both", uk: "p або q, або обидва" },
    { code: "p ^ q   p ⊕ q", en: "exactly one of them", uk: "рівно одне з двох" },
    { code: "p -> q   p → q", en: "if p then q; false only when p is true and q is false", uk: "якщо p, то q; хибне, лише коли p істинне, а q хибне" },
    { code: "p <-> q   p ↔ q", en: "p exactly when q", uk: "p тоді й лише тоді, коли q" },
  ],
  laws: [
    { code: "!(p && q) ≡ !p || !q", en: "De Morgan", uk: "закон де Моргана" },
    { code: "!(p || q) ≡ !p && !q", en: "De Morgan", uk: "закон де Моргана" },
    { code: "p -> q ≡ !p || q ≡ !q -> !p", en: "implication and its contrapositive", uk: "імплікація та її контрапозиція" },
    { code: "!(p -> q) ≡ p && !q", en: "how to break a promise", uk: "як порушити обіцянку" },
    { code: "p || (p && q) ≡ p", en: "absorption", uk: "поглинання" },
  ],
  inference: [
    { code: "p → q, p ∴ q", en: "modus ponens", uk: "modus ponens" },
    { code: "p → q, ¬q ∴ ¬p", en: "modus tollens", uk: "modus tollens" },
    { code: "p ∨ q, ¬p ∴ q", en: "disjunctive syllogism", uk: "диз'юнктивний силогізм" },
    { code: "p → q, q → r ∴ p → r", en: "chain of implications", uk: "ланцюг імплікацій" },
  ],
  fallacies: [
    { code: "p → q, q ∴ p", en: "affirming the consequent", uk: "ствердження наслідку" },
    { code: "p → q, ¬p ∴ ¬q", en: "denying the antecedent", uk: "заперечення умови" },
    { code: "p ∨ q, p ∴ ¬q", en: "“or” isn't exclusive", uk: "«або» не виключає обох" },
  ],
  quantifiers: [
    { code: "all x: P(x)", en: "array.every(P); true for an empty array", uk: "array.every(P); істинне для порожнього масиву" },
    { code: "some x: P(x)", en: "array.some(P)", uk: "array.some(P)" },
    { code: "!(all x: P(x)) ≡ some x: !P(x)", en: "one counterexample is enough", uk: "досить одного контрприкладу" },
    { code: "all x: A(x) -> B(x)", en: "every A is a B", uk: "кожне A є B" },
    { code: "some x: A(x) && B(x)", en: "some A is a B", uk: "деяке A є B" },
  ],
};

export async function generateMetadata({ params }: PageProps<"/[locale]/logic-playground">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "logicPlayground" });
  return {
    title: t("title"),
    ...publicPageMetadata({ path: "/logic-playground", locale, title: t("title"), description: t("metaDescription") }),
  };
}

export default async function LogicPlaygroundPage({ params }: PageProps<"/[locale]/logic-playground">) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "logicPlayground" });

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="on-light focus:outline-none">
        <PageHero title={t("title")} intro={t("intro")} />
        <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-8">
          <LogicPlayground />

          <section aria-labelledby="cheatsheet">
            <h2 id="cheatsheet" className="font-display text-2xl font-bold text-forest-700">
              {t("cheatsheet")}
            </h2>
            <div className="gold-rule mt-3 w-20" />
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(CHEATS) as (keyof typeof CHEATS)[]).map((group) => (
                <div key={group} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-paper-3">
                  <h3 className="font-semibold text-forest-700">{t(`cheats.${group}`)}</h3>
                  <dl className="mt-3 space-y-2.5">
                    {CHEATS[group].map((c) => (
                      <div key={c.code}>
                        <dt>
                          <code className="whitespace-pre-wrap font-mono text-[0.8rem] text-forest-800">{c.code}</code>
                        </dt>
                        <dd className="text-sm text-ink-muted">{locale === "uk" ? c.uk : c.en}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </section>

          <Link
            href="/courses/logic-thinking"
            className="group inline-flex items-center gap-3 rounded-full bg-forest-700 px-7 py-3 font-semibold text-white shadow-lift transition hover:bg-forest-600"
          >
            {t("cta")}
            <ArrowRight aria-hidden className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
