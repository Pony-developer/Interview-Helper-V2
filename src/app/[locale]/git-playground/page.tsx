import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GitPlayground } from "@/components/git/GitPlayground";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { toLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { publicPageMetadata } from "@/lib/seo";

type Cheat = { cmd: string; en: string; uk: string };

const CHEATS: Record<"basics" | "branches" | "undo" | "remote" | "files", Cheat[]> = {
  basics: [
    { cmd: "git init", en: "turn the folder into a repository", uk: "перетворити теку на репозиторій" },
    { cmd: "git status", en: "what changed and what is staged", uk: "що змінено і що в індексі" },
    { cmd: "git add .", en: "stage every change", uk: "додати всі зміни в індекс" },
    { cmd: 'git commit -m "Message"', en: "record the staged snapshot", uk: "зафіксувати знімок з індексу" },
    { cmd: "git log --oneline --graph --all", en: "the whole history as a graph", uk: "уся історія у вигляді графа" },
    { cmd: "git diff / git diff --staged", en: "unstaged / staged changes", uk: "зміни поза індексом / в індексі" },
  ],
  branches: [
    { cmd: "git switch -c feature/x", en: "create a branch and switch to it", uk: "створити гілку й перейти на неї" },
    { cmd: "git merge feature/x", en: "merge a branch into the current one", uk: "злити гілку в поточну" },
    { cmd: "git merge --no-ff feature/x", en: "always create a merge commit", uk: "завжди створювати коміт злиття" },
    { cmd: "git rebase main", en: "replay your commits on top of main", uk: "перенести свої коміти на верхівку main" },
    { cmd: "git cherry-pick <commit>", en: "copy one commit here", uk: "скопіювати один коміт сюди" },
    { cmd: "git flow feature start x", en: "git-flow: a feature branch from develop", uk: "git-flow: гілка функціональності від develop" },
  ],
  undo: [
    { cmd: "git restore <file>", en: "discard changes in the working tree", uk: "скасувати зміни в робочій теці" },
    { cmd: "git restore --staged <file>", en: "unstage, keep the change", uk: "прибрати з індексу, зберігши зміну" },
    { cmd: "git commit --amend", en: "redo the last commit", uk: "переробити останній коміт" },
    { cmd: "git reset --soft HEAD~1", en: "undo a commit, keep it staged", uk: "скасувати коміт, лишивши зміни в індексі" },
    { cmd: "git revert <commit>", en: "a new commit that undoes an old one", uk: "новий коміт, що скасовує старий" },
    { cmd: "git reflog", en: "where HEAD has been: find lost commits", uk: "де бував HEAD: знайти втрачені коміти" },
  ],
  remote: [
    { cmd: "git clone <url>", en: "copy a remote repository", uk: "скопіювати віддалений репозиторій" },
    { cmd: "git fetch", en: "download, change nothing local", uk: "завантажити, нічого не змінюючи локально" },
    { cmd: "git pull --rebase", en: "fetch and rebase your work on top", uk: "отримати й перебазувати свою роботу" },
    { cmd: "git push -u origin feature/x", en: "publish a branch and track it", uk: "опублікувати гілку й відстежувати її" },
    { cmd: "git push --force-with-lease", en: "safe force push after a rebase", uk: "безпечний force push після rebase" },
    { cmd: "git stash / git stash pop", en: "put work aside and bring it back", uk: "відкласти роботу й повернути її" },
  ],
  files: [
    { cmd: 'echo "text" > file.txt', en: "write a file (>> appends)", uk: "записати файл (>> дописує)" },
    { cmd: "cat file.txt", en: "show a file", uk: "показати файл" },
    { cmd: "sed -i 's/old/new/' file.txt", en: "replace text in a file", uk: "замінити текст у файлі" },
    { cmd: "ls / rm / mv / touch", en: "list, delete, rename, create", uk: "список, видалити, перейменувати, створити" },
    { cmd: "teammate commit main \"Msg\" a.txt=hi", en: "simulate a push by a teammate", uk: "симулювати пуш колеги" },
    { cmd: "help", en: "every command the simulator knows", uk: "усі команди, які знає симулятор" },
  ],
};

export async function generateMetadata({ params }: PageProps<"/[locale]/git-playground">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "gitPlayground" });
  return {
    title: t("title"),
    ...publicPageMetadata({ path: "/git-playground", locale, title: t("title"), description: t("metaDescription") }),
  };
}

export default async function GitPlaygroundPage({ params }: PageProps<"/[locale]/git-playground">) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "gitPlayground" });

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="on-light focus:outline-none">
        <PageHero title={t("title")} intro={t("intro")} />
        <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-8">
          <GitPlayground />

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
            href="/courses/git"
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
