import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CrmPlayground } from "@/components/crm/CrmPlayground";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { toLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { publicPageMetadata } from "@/lib/seo";

type Cheat = { cmd: string; en: string; uk: string };

const CHEATS: Record<"app" | "data" | "custom" | "code" | "security" | "look", Cheat[]> = {
  app: [
    { cmd: "view accounts", en: "open a view", uk: "відкрити подання" },
    { cmd: 'open account "Contoso"', en: "open a record", uk: "відкрити запис" },
    { cmd: "new contact", en: "a form for a new record", uk: "форма нового запису" },
    { cmd: 'set telephone1 "+380 44 000 0000"', en: "type into a field of the form", uk: "ввести значення в поле форми" },
    { cmd: "save", en: "save the record", uk: "зберегти запис" },
    { cmd: "qualify / win / lose / resolve", en: "finish a lead, an opportunity, a case", uk: "завершити ліда, угоду, звернення" },
  ],
  data: [
    { cmd: "GET accounts?$select=name&$top=3", en: "read with the Web API", uk: "прочитати через Web API" },
    { cmd: 'POST contacts {"lastname":"Shah"}', en: "create a record", uk: "створити запис" },
    { cmd: 'PATCH accounts(<id>) {"revenue":10}', en: "change some columns", uk: "змінити окремі стовпці" },
    { cmd: "DELETE contacts(<id>)", en: "delete a record", uk: "видалити запис" },
    { cmd: "GET WhoAmI", en: "call a function", uk: "викликати функцію" },
    { cmd: "FETCH <fetch>…</fetch>", en: "run FetchXML", uk: "виконати FetchXML" },
  ],
  custom: [
    { cmd: 'table add new_project "Project" "Projects"', en: "create a table", uk: "створити таблицю" },
    { cmd: 'column add account new_tier choice "Tier" "Gold, Silver"', en: "add a column", uk: "додати стовпець" },
    { cmd: "column require account telephone1 required", en: "make a column required", uk: "зробити стовпець обов'язковим" },
    { cmd: "key add account accountnumber", en: "add an alternate key", uk: "додати альтернативний ключ" },
    { cmd: 'rule add account "Why" when creditonhold eq Yes then require description', en: "add a business rule", uk: "додати бізнес-правило" },
    { cmd: "relationship set contact_customer_accounts restrict", en: "what deleting a parent does", uk: "що робить видалення батьківського запису" },
  ],
  code: [
    { cmd: "handler add account onload Contoso.Account.onLoad", en: "run a function when the form opens", uk: "виконати функцію при відкритті форми" },
    { cmd: "handler add account onchange revenue Contoso.onRevenue", en: "run it when a column changes", uk: "виконати її при зміні стовпця" },
    { cmd: "step add CreditLimit Update of account preoperation filter creditlimit", en: "register a plug-in step", uk: "зареєструвати крок плагіна" },
    { cmd: "step remove CreditLimit", en: "unregister it", uk: "скасувати реєстрацію" },
    { cmd: "steps / plugins / traces", en: "what is registered, what it wrote", uk: "що зареєстровано й що записано" },
    { cmd: "answer no", en: "how confirmation dialogs are answered", uk: "як відповідати на діалоги підтвердження" },
  ],
  security: [
    { cmd: 'runas "Roman Petrenko"', en: "act as another user", uk: "діяти від імені іншого користувача" },
    { cmd: "role set Salesperson account delete user", en: "change a role: delete own accounts", uk: "змінити роль: видаляти власні акаунти" },
    { cmd: 'role assign "Sales Manager" "Roman Petrenko"', en: "give a user a role", uk: "надати користувачу роль" },
    { cmd: 'access "Roman Petrenko" account Fabrikam', en: "what a user may do with a record", uk: "що користувач може робити із записом" },
    { cmd: 'share "Roman Petrenko" read,write', en: "share the open record", uk: "поділитися відкритим записом" },
    { cmd: "secure account.creditlimit", en: "column security", uk: "безпека стовпця" },
  ],
  look: [
    { cmd: "help", en: "every command", uk: "усі команди" },
    { cmd: "columns account", en: "the columns of a table", uk: "стовпці таблиці" },
    { cmd: "roles", en: "roles and who has them", uk: "ролі та хто їх має" },
    { cmd: "GET EntityDefinitions(LogicalName='account')", en: "metadata through the Web API", uk: "метадані через Web API" },
  ],
};

export async function generateMetadata({ params }: PageProps<"/[locale]/crm-playground">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "crmPlayground" });
  return {
    title: t("title"),
    ...publicPageMetadata({ path: "/crm-playground", locale, title: t("title"), description: t("metaDescription") }),
  };
}

export default async function CrmPlaygroundPage({ params }: PageProps<"/[locale]/crm-playground">) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "crmPlayground" });

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="on-light focus:outline-none">
        <PageHero title={t("title")} intro={t("intro")} />
        <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-8">
          <CrmPlayground />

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
                      <div key={c.cmd}>
                        <dt>
                          <code className="font-mono text-[0.8rem] text-forest-800 [overflow-wrap:anywhere]">{c.cmd}</code>
                        </dt>
                        <dd className="text-sm text-ink-muted">{locale === "uk" ? c.uk : c.en}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-3xl text-sm text-ink-soft">{t("simulatorNote")}</p>
          </section>

          <Link
            href="/courses/dynamics-crm"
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
