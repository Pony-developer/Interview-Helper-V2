"use client";

import { ArrowDown, ArrowUp, ExternalLink, Play, Plus, Trash2, X } from "lucide-react";
import { useCallback, useState } from "react";
import { adminRunCSharpAction, deleteSlideAction, saveSlideAction } from "@/app/actions/admin-courses";
import { Link, useRouter } from "@/i18n/navigation";
import { CRM_STARTER, CSHARP_STARTER, CSS_STARTER, emptyLoc, GIT_STARTER, HTML_STARTER, JS_STARTER, newQuestion, PY_STARTER, SQL_STARTER, type QuestionForm, type SlideFormState, type Source } from "@/lib/admin/course-forms";
import { parseSpec, runConfigChecks } from "@/lib/config-check";
import { parseCssSpec, runCssChecks } from "@/lib/css-check";
import { parseHtmlSpec, runHtmlChecks } from "@/lib/html-check";
import { parseCrmSpec } from "@/lib/crm-sim";
import { checkCrmInBrowser } from "@/lib/crm-sim/client";
import { runGitPractice } from "@/lib/git-sim";
import { runJsInBrowser } from "@/lib/runner/js-client";
import { runPythonInBrowser } from "@/lib/runner/python-client";
import { runSqlInBrowser } from "@/lib/runner/sql-client";
import { EnglishExerciseEditor } from "../english/EnglishExerciseEditor";
import { LogicExerciseEditor } from "../logic/LogicExerciseEditor";
import { btn, callAction, CodeArea, Field, inputCls, LocalizedField, monoCls, SaveBar, Section, SourceBadge, type SaveStatus } from "../fields";

const LETTERS = "abcdefghij";
const KIND_LABEL = { lecture: "Lecture", quiz: "Quiz", practice: "Practice" } as const;

function QuestionEditor({
  q,
  index,
  total,
  onChange,
  onMove,
  onRemove,
}: {
  q: QuestionForm;
  index: number;
  total: number;
  onChange: (q: QuestionForm) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  const toggleCorrect = (id: string) => {
    if (q.mode === "single") return onChange({ ...q, correct: [id] });
    onChange({ ...q, correct: q.correct.includes(id) ? q.correct.filter((c) => c !== id) : [...q.correct, id] });
  };
  const addOption = () => {
    const id = [...LETTERS].find((l) => !q.options.some((o) => o.id === l));
    if (id) onChange({ ...q, options: [...q.options, { id, text: emptyLoc() }] });
  };

  return (
    <fieldset className="space-y-4 rounded-xl border border-paper-3 p-4">
      <legend className="px-1 font-display text-sm font-bold text-forest-800">Question {index + 1}</legend>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Id" htmlFor={`q-id-${index}`} className="w-32">
          <input id={`q-id-${index}`} value={q.id} onChange={(e) => onChange({ ...q, id: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Answers" htmlFor={`q-mode-${index}`} className="w-48">
          <select
            id={`q-mode-${index}`}
            value={q.mode}
            onChange={(e) => {
              const mode = e.target.value as QuestionForm["mode"];
              onChange({ ...q, mode, correct: mode === "single" ? q.correct.slice(0, 1) : q.correct });
            }}
            className={inputCls}
          >
            <option value="single">One correct answer</option>
            <option value="multi">Several correct answers</option>
          </select>
        </Field>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" aria-label={`Move question ${index + 1} up`} disabled={index === 0} onClick={() => onMove(-1)} className={`${btn.ghost} px-2`}>
            <ArrowUp aria-hidden className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Move question ${index + 1} down`}
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className={`${btn.ghost} px-2`}
          >
            <ArrowDown aria-hidden className="h-4 w-4" />
          </button>
          <button type="button" onClick={onRemove} className={btn.danger}>
            <Trash2 aria-hidden className="h-4 w-4" /> Remove
          </button>
        </div>
      </div>
      <LocalizedField id={`q-prompt-${index}`} label="Question (Markdown)" value={q.prompt} onChange={(prompt) => onChange({ ...q, prompt })} rows={2} />

      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Options · tick the correct {q.mode === "single" ? "one" : "ones"}</p>
        <ul className="space-y-2">
          {q.options.map((o, oi) => (
            <li key={o.id} className="flex items-center gap-3">
              <label className="flex w-16 shrink-0 items-center gap-2 font-mono text-sm">
                <input
                  type={q.mode === "single" ? "radio" : "checkbox"}
                  name={`q-correct-${index}`}
                  checked={q.correct.includes(o.id)}
                  onChange={() => toggleCorrect(o.id)}
                  className="h-4 w-4 accent-forest-700"
                  aria-label={`Option ${o.id.toUpperCase()} is correct`}
                />
                {o.id.toUpperCase()}
              </label>
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                {(["en", "uk"] as const).map((lang) => (
                  <input
                    key={lang}
                    aria-label={`Option ${o.id.toUpperCase()} (${lang})`}
                    placeholder={lang.toUpperCase()}
                    value={o.text[lang]}
                    onChange={(e) =>
                      onChange({ ...q, options: q.options.map((x, xi) => (xi === oi ? { ...x, text: { ...x.text, [lang]: e.target.value } } : x)) })
                    }
                    className={inputCls}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label={`Remove option ${o.id.toUpperCase()}`}
                onClick={() => onChange({ ...q, options: q.options.filter((x) => x.id !== o.id), correct: q.correct.filter((c) => c !== o.id) })}
                className={`${btn.ghost} px-2`}
              >
                <X aria-hidden className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={addOption} disabled={q.options.length >= LETTERS.length} className={`${btn.ghost} mt-2`}>
          <Plus aria-hidden className="h-4 w-4" /> Option
        </button>
      </div>
    </fieldset>
  );
}

export function SlideEditor({
  initial,
  meta,
  modules,
}: {
  initial: SlideFormState;
  meta?: { source: Source; updatedAt: string };
  modules: { id: string; title: string }[];
}) {
  const router = useRouter();
  const create = initial.id === null;
  const [s, setS] = useState(initial);
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle" });
  const [runNote, setRunNote] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [running, setRunning] = useState(false);
  const set = <K extends keyof SlideFormState>(key: K, value: SlideFormState[K]) => setS((prev) => ({ ...prev, [key]: value }));
  const setExerciseSetup = useCallback((setup: string) => setS((prev) => ({ ...prev, setup })), []);
  const setExerciseExpected = useCallback((expectedOutput: string) => setS((prev) => ({ ...prev, expectedOutput })), []);
  /** Exercises have no code, and their expected result is worked out from the exercise. */
  const isExercise = s.language === "english" || s.language === "logic";
  const backHref = `/admin/courses/${s.course}`;

  async function save() {
    setStatus({ kind: "saving" });
    const res = await callAction(() => saveSlideAction({ ...s, slug: s.slug.trim() }));
    if (!res.ok) return setStatus({ kind: "error", errors: res.errors });
    setStatus({ kind: "saved", at: Date.now() });
    if (create && "id" in res && res.id) router.replace(`/admin/courses/${s.course}/slides/${res.id}`);
    else router.refresh();
  }

  async function remove() {
    if (!s.id || !confirm(`Delete slide "${s.slug}" and learners' progress on it? This can't be undone.`)) return;
    setStatus({ kind: "saving" });
    const res = await callAction(() => deleteSlideAction(s.id!));
    if (!res.ok) return setStatus({ kind: "error", errors: res.errors });
    router.replace(backHref);
  }

  async function runSolution() {
    setRunning(true);
    setRunNote(null);
    if (s.language === "git") {
      const run = runGitPractice(s.setup, s.solution);
      setRunning(false);
      const failed = [...run.setup, ...run.transcript].filter((e) => e.error);
      set("expectedOutput", run.output);
      return setRunNote(
        failed.length
          ? { tone: "error", text: `Snapshot filled in, but some commands failed:\n${failed.map((e) => `$ ${e.command}\n${e.output}`).join("\n")}` }
          : { tone: "ok", text: "Expected repository snapshot filled in from the solution." },
      );
    }
    if (s.language === "crm") {
      const spec = parseCrmSpec(s.setup);
      const run = spec ? await checkCrmInBrowser(spec, s.solution) : null;
      setRunning(false);
      if (!spec || !run) return setRunNote({ tone: "error", text: "The setup isn't valid JSON: it needs mode (app, webapi, fetch, form, plugin) and checks (id, label.en, label.uk, rules)." });
      if (typeof run === "string") return setRunNote({ tone: "error", text: `The emulator couldn't run the solution (${run}).` });
      if (!run.ok) return setRunNote({ tone: "error", text: `The solution failed: ${run.error}` });
      set("expectedOutput", run.output);
      const failed = run.results.filter((r) => !r.ok);
      return setRunNote(
        failed.length
          ? { tone: "error", text: `Filled in, but the solution fails these checks:\n${failed.map((r) => `${r.id}: ${spec.checks.find((c) => c.id === r.id)?.label.en}`).join("\n")}` }
          : { tone: "ok", text: "The solution passes every check. Expected result filled in." },
      );
    }
    if (s.language === "config") {
      setRunning(false);
      const spec = parseSpec(s.setup);
      if (!spec) return setRunNote({ tone: "error", text: "The checklist isn't valid JSON: it needs file, format and checks (id, label.en, label.uk, rules)." });
      const run = runConfigChecks(spec, s.solution);
      if (!run.ok) return setRunNote({ tone: "error", text: `The solution doesn't parse: ${run.error}` });
      set("expectedOutput", run.output);
      const failed = run.results.filter((r) => !r.ok);
      return setRunNote(
        failed.length
          ? { tone: "error", text: `Filled in, but the solution fails these checks:\n${failed.map((r) => `${r.id}: ${r.label.en}`).join("\n")}` }
          : { tone: "ok", text: "The solution passes every check. Expected result filled in." },
      );
    }
    if (s.language === "css") {
      const spec = parseCssSpec(s.setup);
      if (!spec) {
        setRunning(false);
        return setRunNote({ tone: "error", text: "The checklist isn't valid JSON: it needs html and checks (id, label.en, label.uk, rules)." });
      }
      try {
        const run = await runCssChecks(spec, s.solution);
        if (!run.ok) return setRunNote({ tone: "error", text: run.error === "braces" ? "The curly braces of the solution don't match." : "A comment in the solution is never closed." });
        set("expectedOutput", run.output);
        const failed = run.results.filter((r) => !r.ok);
        return setRunNote(
          failed.length
            ? { tone: "error", text: `Filled in, but the solution fails these checks:\n${failed.map((r) => `${r.id}: ${r.label.en}`).join("\n")}` }
            : { tone: "ok", text: "The solution passes every check. Expected result filled in." },
        );
      } catch (e) {
        return setRunNote({ tone: "error", text: `A rule can't be read: ${e instanceof Error ? e.message : String(e)}` });
      } finally {
        setRunning(false);
      }
    }
    if (s.language === "html") {
      setRunning(false);
      const spec = parseHtmlSpec(s.setup);
      if (!spec) return setRunNote({ tone: "error", text: "The checklist isn't valid JSON: it needs checks (id, label.en, label.uk, rules)." });
      try {
        const run = runHtmlChecks(spec, s.solution);
        if (!run.ok) return setRunNote({ tone: "error", text: `The solution isn't valid HTML: ${JSON.stringify(run.problem)}` });
        set("expectedOutput", run.output);
        const failed = run.results.filter((r) => !r.ok);
        return setRunNote(
          failed.length
            ? { tone: "error", text: `Filled in, but the solution fails these checks:\n${failed.map((r) => `${r.id}: ${r.label.en}`).join("\n")}` }
            : { tone: "ok", text: "The solution passes every check. Expected result filled in." },
        );
      } catch (e) {
        return setRunNote({ tone: "error", text: `A rule can't be read: ${e instanceof Error ? e.message : String(e)}` });
      }
    }
    if (s.language === "sql") {
      const result = await runSqlInBrowser(s.setup, s.solution);
      setRunning(false);
      if (result.status === "unavailable") return setRunNote({ tone: "error", text: `PostgreSQL couldn't run the solution (${result.reason}).` });
      if (result.status === "error") return setRunNote({ tone: "error", text: `The solution failed:
${result.error}` });
      set("expectedOutput", result.output);
      return setRunNote({ tone: "ok", text: "Expected output filled in from the solution." });
    }
    if (s.language === "javascript" || s.language === "typescript" || s.language === "python") {
      const result = s.language === "python" ? await runPythonInBrowser(s.solution) : await runJsInBrowser(s.solution, { typescript: s.language === "typescript" });
      setRunning(false);
      if (result.status === "unavailable") return setRunNote({ tone: "error", text: `The solution couldn't run (${result.reason}).` });
      if (result.status === "syntax-error") return setRunNote({ tone: "error", text: result.message });
      set("expectedOutput", result.output);
      return setRunNote(
        result.error
          ? { tone: "error", text: `Output copied, but the program also failed:\n${result.error}` }
          : { tone: "ok", text: "Expected output filled in from the solution." },
      );
    }
    const res = await callAction(() => adminRunCSharpAction(s.solution));
    setRunning(false);
    if (!res.ok) return setRunNote({ tone: "error", text: res.errors.join(" ") });
    const run = res.run;
    if (run.status === "compile-error") return setRunNote({ tone: "error", text: `The solution doesn't compile:\n${run.messages}` });
    if (run.status === "unavailable") return setRunNote({ tone: "error", text: `Wandbox is unavailable (${run.reason}). Try again in a minute.` });
    set("expectedOutput", run.output);
    setRunNote({
      tone: run.runtimeError ? "error" : "ok",
      text: run.runtimeError ? `Output copied, but the program also failed:\n${run.runtimeError}` : "Expected output filled in from the solution.",
    });
  }

  const codeLanguage = s.language === "config" ? parseSpec(s.setup)?.format : s.language;
  const updateQuestion = (i: number, q: QuestionForm) => set("questions", s.questions.map((x, xi) => (xi === i ? q : x)));
  const moveQuestion = (i: number, dir: -1 | 1) => {
    const next = [...s.questions];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    set("questions", next);
  };

  return (
    <div className="space-y-6">
      {meta ? (
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <SourceBadge source={meta.source} />
          <span>Last updated {new Date(meta.updatedAt).toLocaleString()}</span>
          <Link href={`/courses/${s.course}/${initial.slug}`} target="_blank" className="inline-flex items-center gap-1 font-semibold text-forest-700 hover:underline">
            View on site <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          </Link>
        </p>
      ) : null}

      <Section title={`${KIND_LABEL[s.kind]} slide`}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slug" htmlFor="slide-slug" hint={`URL: /courses/${s.course}/<slug>. Changing it breaks old links.`}>
            <input id="slide-slug" value={s.slug} onChange={(e) => set("slug", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Module" htmlFor="slide-module" hint={create ? undefined : "Moving a slide puts it at the end of the other module."}>
            <select id="slide-module" value={s.moduleId} onChange={(e) => set("moduleId", e.target.value)} className={inputCls}>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <LocalizedField id="slide-title" label="Title" value={s.title} onChange={(v) => set("title", v)} />
      </Section>

      <Section
        title={s.kind === "lecture" ? "Lecture text" : s.kind === "quiz" ? "Introduction (optional)" : "Task statement"}
        description="GitHub-flavoured Markdown. Use ```csharp or ```sql fences for highlighted code."
      >
        <LocalizedField id="slide-body" label="Markdown" value={s.body} onChange={(v) => set("body", v)} rows={s.kind === "lecture" ? 22 : 10} markdown />
      </Section>

      {s.kind === "quiz" ? (
        <Section
          title="Questions"
          description="Each fully correct answer is worth one point, so the quiz is worth as many points as it has questions."
          actions={
            <button type="button" onClick={() => set("questions", [...s.questions, newQuestion(s.questions.length + 1)])} className={btn.secondary}>
              <Plus aria-hidden className="h-4 w-4" /> Question
            </button>
          }
        >
          {s.questions.map((q, i) => (
            <QuestionEditor
              key={i}
              q={q}
              index={i}
              total={s.questions.length}
              onChange={(next) => updateQuestion(i, next)}
              onMove={(dir) => moveQuestion(i, dir)}
              onRemove={() => set("questions", s.questions.filter((_, xi) => xi !== i))}
            />
          ))}
        </Section>
      ) : null}

      {s.kind === "practice" ? (
        <Section
          title={s.language === "sql" ? "PostgreSQL practice" : s.language === "git" ? "Git practice" : s.language === "crm" ? "CRM emulator practice" : s.language === "config" ? "Config file practice" : s.language === "css" ? "CSS practice" : s.language === "html" ? "HTML practice" : s.language === "english" ? "English exercise" : s.language === "logic" ? "Logic exercise" : s.language === "javascript" ? "JavaScript practice" : s.language === "typescript" ? "TypeScript practice" : s.language === "python" ? "Python practice" : "C# practice"}
          description={
            s.language === "config"
              ? "The learner writes one file (Dockerfile, YAML, Terraform, nginx, shell). The checklist runs in their browser and nothing is executed; a check passes when every item of the list does."
              : s.language === "crm"
              ? "The learner works in the Dynamics CRM emulator in their browser. The setup says what they write (app: clicks and commands, webapi, fetch, form, plugin), how the environment starts and what is checked."
              : s.language === "git"
              ? "Runs on the Git simulator in the learner's browser: the setup script builds the starting repository, then the learner types commands (the starter is a comment or a few commands). A check passes when the repository snapshot (branches, tags, commits by message and changed files, working tree, files at HEAD) matches the expected one."
              : s.language === "sql"
              ? "Runs in the learner's browser on PostgreSQL (PGlite): the setup script first, then their code. Every statement that returns rows prints a psql-style table; a run passes when the tables match the expected output."
              : s.language === "logic"
              ? "A logic exercise in one or more sections, each in a playground (truth table, formula, proof, small world, Venn diagram, logic grid, trace table…). The learner's browser checks every item; the practice passes when all of them are right. Puzzles and proofs are solved as you edit, so an exercise without a solution can't be saved."
              : s.language === "english"
              ? "An English exercise in one or more sections, each in a playground (gap fill, word bank, matching, dialogue, dictation, writing…). The learner's browser checks every item; the practice passes when all of them are right. The expected result is worked out from the exercise as you edit it."
              : s.language === "html"
              ? "The learner writes markup and sees the page. Their browser parses it and checks what it contains (nothing is executed); a check passes when all of its rules do."
              : s.language === "css"
              ? "The learner styles the HTML from the checklist and sees it live. Their browser renders the page and checks computed styles and positions; a check passes when all of its rules do."
              : s.language === "javascript"
              ? "Runs in a Web Worker in the learner's browser (no DOM or network; top-level await works). A run passes when console.log prints exactly the expected output."
              : s.language === "python"
              ? "Runs on Python 3.14 (Pyodide) in the learner's browser: no threads, network or input(). Packages such as pydantic, fastapi, httpx and pytest load when they are imported. A run passes when print() prints exactly the expected output."
              : s.language === "typescript"
              ? "Compiled to JavaScript in the learner's browser (types are erased, not checked), then run like a JavaScript practice. A run passes when console.log prints exactly the expected output."
              : "Learners start from the starter code. A run passes when the program prints exactly the expected output (trailing spaces and blank lines are ignored)."
          }
        >
          <Field label="Language" htmlFor="slide-language">
            <select
              id="slide-language"
              value={s.language}
              onChange={(e) => {
                const language = e.target.value as SlideFormState["language"];
                const blank = (code: string) => !code.trim() || code === CSHARP_STARTER || code === SQL_STARTER || code === GIT_STARTER || code === JS_STARTER || code === PY_STARTER || code === CSS_STARTER || code === HTML_STARTER || code === CRM_STARTER;
                const fresh = language === "sql" ? SQL_STARTER : language === "git" ? GIT_STARTER : language === "config" ? "" : language === "javascript" || language === "typescript" ? JS_STARTER : language === "python" ? PY_STARTER : language === "css" ? CSS_STARTER : language === "html" ? HTML_STARTER : language === "crm" ? CRM_STARTER : language === "english" || language === "logic" ? "" : CSHARP_STARTER;
                setS((prev) => ({
                  ...prev,
                  language,
                  starter: blank(prev.starter) ? fresh : prev.starter,
                  solution: blank(prev.solution) ? fresh : prev.solution,
                }));
              }}
              className={inputCls}
            >
              <option value="csharp">C# (Wandbox)</option>
              <option value="sql">PostgreSQL (in the browser)</option>
              <option value="git">Git (simulator in the browser)</option>
              <option value="config">Config file (checklist in the browser)</option>
              <option value="javascript">JavaScript (in the browser)</option>
              <option value="typescript">TypeScript (in the browser)</option>
              <option value="python">Python (in the browser)</option>
              <option value="css">CSS (rendered in the browser)</option>
              <option value="html">HTML (checklist in the browser)</option>
              <option value="crm">Dynamics CRM (emulator in the browser)</option>
              <option value="english">English exercise (playgrounds in the browser)</option>
              <option value="logic">Logic exercise (playgrounds in the browser)</option>
            </select>
          </Field>
          {s.language === "english" ? (
            <EnglishExerciseEditor setup={s.setup} onChange={setExerciseSetup} onExpected={setExerciseExpected} />
          ) : s.language === "logic" ? (
            <LogicExerciseEditor setup={s.setup} onChange={setExerciseSetup} onExpected={setExerciseExpected} />
          ) : s.language !== "csharp" && s.language !== "javascript" && s.language !== "typescript" && s.language !== "python" ? (
            <Field
              label={s.language === "config" || s.language === "html" ? "Checklist (JSON)" : s.language === "css" ? "HTML and checklist (JSON)" : s.language === "crm" ? "Environment and checklist (JSON)" : "Setup script"}
              htmlFor="slide-setup"
              hint={
                s.language === "config"
                  ? "file, format (yaml, dockerfile, shell, hcl, nginx, text) and checks; the rules are described in src/lib/config-check. Learners see the labels."
                  : s.language === "html"
                  ? "checks only; the rules are described in src/lib/html-check. Learners see the labels."
                  : s.language === "css"
                  ? "html (the page) and checks; the rules are described in src/lib/css-check. Learners see the HTML and the labels."
                  : s.language === "crm"
                  ? "mode, seed (commands), plugins, script, demo and checks; the rules are described in src/lib/crm-sim/checks.ts. Learners see the labels."
                  : s.language === "git"
                  ? "Shell and git commands that build the starting repository (teammate commit … simulates pushes by others). Learners can read it."
                  : "CREATE TABLE and INSERT statements for the practice database. Learners can read it above the editor."
              }
            >
              <CodeArea id="slide-setup" ariaLabel="Setup script" language={s.language === "config" || s.language === "css" || s.language === "html" || s.language === "crm" ? "json" : s.language === "git" ? "shell" : "sql"} value={s.setup} onChange={(v) => set("setup", v)} rows={12} />
            </Field>
          ) : null}
          {isExercise ? null : (
          <>
          <Field label="Starter code" htmlFor="slide-starter">
            <CodeArea id="slide-starter" ariaLabel="Starter code" language={codeLanguage} value={s.starter} onChange={(v) => set("starter", v)} rows={14} />
          </Field>
          <Field label="Reference solution" htmlFor="slide-solution" hint="Never shown to learners.">
            <CodeArea id="slide-solution" ariaLabel="Reference solution" language={codeLanguage} value={s.solution} onChange={(v) => set("solution", v)} rows={14} />
          </Field>
          </>
          )}
          {isExercise ? null : (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={runSolution} disabled={running || !s.solution.trim()} className={btn.secondary}>
              <Play aria-hidden className="h-4 w-4" /> {running ? (s.language === "sql" ? "Running on PostgreSQL…" : s.language === "git" || s.language === "config" || s.language === "javascript" || s.language === "typescript" || s.language === "python" ? "Running…" : "Running on Wandbox…") : "Run solution and fill expected output"}
            </button>
            {runNote ? (
              <pre className={`whitespace-pre-wrap font-sans text-sm ${runNote.tone === "ok" ? "text-success" : "text-danger"}`}>{runNote.text}</pre>
            ) : null}
          </div>
          )}
          <div className={`grid gap-5 ${isExercise ? "sm:grid-cols-[10rem]" : "sm:grid-cols-[1fr_10rem]"}`}>
            {isExercise ? null : (
            <Field label="Expected output" htmlFor="slide-expected" hint="Never shown to learners. Put it in the task statement if they should see it.">
              <textarea
                id="slide-expected"
                rows={6}
                value={s.expectedOutput}
                onChange={(e) => set("expectedOutput", e.target.value)}
                className={`${monoCls} resize-y`}
              />
            </Field>
            )}
            <Field label="Points" htmlFor="slide-score">
              <input
                id="slide-score"
                type="number"
                min={1}
                max={100}
                value={s.maxScore}
                onChange={(e) => set("maxScore", Number(e.target.value))}
                className={inputCls}
              />
            </Field>
          </div>
        </Section>
      ) : null}

      <SaveBar status={status} onSave={save}>
        <Link href={backHref} className={btn.ghost}>
          Back to course
        </Link>
        {!create ? (
          <button type="button" onClick={remove} className={btn.danger}>
            <Trash2 aria-hidden className="h-4 w-4" /> Delete slide
          </button>
        ) : null}
      </SaveBar>
    </div>
  );
}
