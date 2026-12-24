"use client";

import { AlertTriangle, Ban, Building2, CheckCircle2, ChevronDown, CircleX, ClipboardCheck, Contact, Headset, Info, Lock, Plus, RotateCcw, Save, Search, Share2, Sparkles, Star, Table2, Trash2, Trophy, UserRound, UserRoundCog, Users, X, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type ReactNode } from "react";
import { quote, type ActionModel, type CrmModel, type FieldModel, type ScreenModel } from "@/lib/crm-sim";
import type { Crm } from "./useCrm";

type Run = Crm["run"];

const TABLE_ICONS: Record<string, LucideIcon> = { account: Building2, contact: Contact, lead: Star, opportunity: Trophy, incident: Headset, task: ClipboardCheck, systemuser: UserRound, businessunit: Building2, team: Users };
const GROUPS: { key: "sales" | "service" | "custom" | "system"; tables: (t: CrmModel["tables"][number]) => boolean }[] = [
  { key: "sales", tables: (t) => ["account", "contact", "lead", "opportunity"].includes(t.name) },
  { key: "service", tables: (t) => ["incident", "task"].includes(t.name) },
  { key: "custom", tables: (t) => t.custom },
  { key: "system", tables: (t) => t.system },
];

/** The model-driven app of the CRM emulator: site map, views and forms. Every click becomes a command. */
export function CrmApp({ model, run }: { model: CrmModel; run: Run }) {
  const t = useTranslations("crm");
  // A dialog stays until it's closed; each command brings a new list of dialogs.
  const [closed, setClosed] = useState<CrmModel["dialogs"] | null>(null);
  const last = model.entries[model.entries.length - 1];
  const dialogs = closed === model.dialogs ? [] : model.dialogs;
  const problem = last?.error && !model.dialogs.length && /^[a-z]/.test(last.command) ? last.text : null;

  return (
    <section aria-label={t("app")} className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white text-ink shadow-card ring-1 ring-paper-3">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-forest-800 px-4 py-2.5 text-white">
        <span className="font-display text-base font-bold">{t("appName")}</span>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider text-forest-100">{t("emulator")}</span>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <UserRound aria-hidden className="h-4 w-4 text-gold-300" />
          <span className="sr-only">{t("actAs")}</span>
          <select
            value={model.user.name}
            onChange={(e) => void run(`runas ${quote(e.target.value)}`)}
            title={model.user.roles.join(", ")}
            className="max-w-[15rem] rounded-lg border border-white/20 bg-forest-900 px-2 py-1 text-sm text-white"
          >
            {model.users.map((u) => (
              <option key={u} value={u}>
                {u}
                {u === model.user.name ? ` · ${model.user.roles.join(", ") || t("noRoles")}` : ""}
              </option>
            ))}
          </select>
        </label>
      </header>

      {model.globalNotes.map((n, i) => (
        <p key={i} className="border-b border-paper-3 bg-gold-100 px-4 py-2 text-sm text-gold-800">
          {n}
        </p>
      ))}

      <div className="flex min-h-[26rem] flex-col md:flex-row">
        <SiteMap model={model} run={run} />
        <div className="flex min-w-0 flex-1 flex-col">
          {problem ? (
            <p role="alert" className="flex items-start gap-2 border-b border-paper-3 bg-danger-soft px-4 py-2 text-sm text-danger">
              <CircleX aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 break-words">{problem}</span>
            </p>
          ) : null}
          {model.screen.kind === "home" ? (
            <div className="grid flex-1 place-items-center p-8 text-center text-sm text-ink-muted">
              <div>
                <Table2 aria-hidden className="mx-auto mb-3 h-8 w-8 text-gold-600" />
                {t("home")}
              </div>
            </div>
          ) : model.screen.kind === "view" ? (
            <ViewScreen key={`${model.screen.table}:${model.screen.view}`} screen={model.screen} run={run} />
          ) : (
            <FormScreen key={`${model.screen.table}:${model.screen.id ?? "new"}`} screen={model.screen} run={run} principals={model.principals} />
          )}
        </div>
      </div>

      {dialogs.length ? (
        <div className="absolute inset-0 z-20 grid place-items-center bg-forest-950/50 p-4">
          <div role="alertdialog" aria-modal="true" aria-label={dialogs[0].title} className="max-h-full w-full max-w-md overflow-auto rounded-2xl bg-white p-5 shadow-lift">
            {dialogs.map((d, i) => (
              <div key={i} className={i ? "mt-4 border-t border-paper-3 pt-4" : ""}>
                <h3 className="font-semibold text-forest-700">{d.title}</h3>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-ink-muted">{d.text}</p>
              </div>
            ))}
            <div className="mt-5 text-right">
              <button type="button" autoFocus onClick={() => setClosed(model.dialogs)} className="rounded-full bg-forest-700 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-600">
                OK
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function SiteMap({ model, run }: { model: CrmModel; run: Run }) {
  const t = useTranslations("crm");
  const open = model.screen.kind === "home" ? null : model.screen.table;
  return (
    <nav aria-label={t("siteMap")} className="flex shrink-0 gap-x-4 overflow-x-auto border-b border-paper-3 bg-paper p-2 md:w-44 md:flex-col md:gap-y-3 md:border-b-0 md:border-r md:p-3">
      {GROUPS.map((g) => {
        const tables = model.tables.filter(g.tables);
        if (!tables.length) return null;
        return (
          <div key={g.key} className="flex shrink-0 gap-1 md:block">
            <p className="hidden px-2 pb-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft md:block">{t(`groups.${g.key}`)}</p>
            {tables.map((x) => {
              const Icon = TABLE_ICONS[x.name] ?? Table2;
              return (
                <button
                  key={x.name}
                  type="button"
                  disabled={!x.readable}
                  aria-current={open === x.name ? "page" : undefined}
                  title={x.readable ? x.name : t("noPrivilege")}
                  onClick={() => void run(`view ${x.name}`)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-1.5 text-left text-sm transition disabled:opacity-40 md:w-full ${
                    open === x.name ? "bg-forest-700 font-semibold text-white" : "text-ink hover:bg-paper-2"
                  }`}
                >
                  <Icon aria-hidden className="h-4 w-4 shrink-0 opacity-80" />
                  {x.plural}
                </button>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

function CommandButton({ icon: Icon, children, onClick, tone = "plain" }: { icon: LucideIcon; children: ReactNode; onClick: () => void; tone?: "plain" | "danger" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition hover:bg-paper-2 ${tone === "danger" ? "text-danger" : "text-forest-700"}`}
    >
      <Icon aria-hidden className="h-4 w-4" />
      {children}
    </button>
  );
}

function ViewScreen({ screen, run }: { screen: Extract<ScreenModel, { kind: "view" }>; run: Run }) {
  const t = useTranslations("crm");
  const [find, setFind] = useState("");
  const needle = find.trim().toLowerCase();
  const rows = screen.rows.map((cells, i) => ({ cells, id: screen.ids[i] })).filter((r) => !needle || r.cells.some((c) => c.toLowerCase().includes(needle)));
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-paper-3 px-4 py-2">
        {screen.canCreate ? (
          <CommandButton icon={Plus} onClick={() => void run(`new ${screen.table}`)}>
            {t("actions.new")}
          </CommandButton>
        ) : null}
        <label className="ml-auto flex items-center gap-2 rounded-lg border border-paper-3 px-2.5 py-1 text-sm">
          <Search aria-hidden className="h-4 w-4 text-ink-soft" />
          <span className="sr-only">{t("find")}</span>
          <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={t("find")} className="w-32 bg-transparent outline-none sm:w-40" />
        </label>
      </div>
      <div className="px-4 pt-3">
        <label className="relative inline-flex items-center">
          <span className="sr-only">{t("view")}</span>
          <select
            value={screen.view}
            onChange={(e) => void run(`view ${screen.table} ${quote(e.target.value)}`)}
            className="appearance-none bg-transparent pr-7 font-display text-xl font-bold text-forest-700 outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            {screen.views.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-0 h-5 w-5 text-forest-700" />
        </label>
      </div>
      <div className="overflow-x-auto px-4 pb-4 pt-2">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-paper-3 text-left text-xs text-ink-soft">
              {screen.columns.map((c, i) => (
                <th key={i} scope="col" className="px-2 py-2 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-paper-2 hover:bg-forest-50">
                {r.cells.map((c, i) => (
                  <td key={i} className="px-2 py-2">
                    {i === 0 ? (
                      <button type="button" onClick={() => void run(`open ${screen.table} ${quote(uniqueName(screen, r.cells[0]) ? r.cells[0] : r.id)}`)} className="text-left font-semibold text-forest-600 underline-offset-2 pointer-coarse:py-2 hover:underline">
                        {c || "—"}
                      </button>
                    ) : (
                      c
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length ? null : <p className="py-8 text-center text-sm text-ink-muted">{t("noRecords")}</p>}
        <p className="pt-2 text-xs text-ink-soft">{t("rows", { count: rows.length })}</p>
      </div>
    </>
  );
}

/** Commands are nicer with names, but two records may share one. */
const uniqueName = (screen: Extract<ScreenModel, { kind: "view" }>, name: string) => Boolean(name) && screen.rows.filter((r) => r[0] === name).length === 1 && !["task", "opportunity", "lead"].includes(screen.table);

type Prompt = "assign" | "share" | "lose" | "resolve" | "delete";
const ACTION_ICONS: Record<ActionModel, LucideIcon> = { save: Save, qualify: Sparkles, disqualify: Ban, win: Trophy, lose: CircleX, resolve: CheckCircle2, deactivate: Ban, activate: RotateCcw, assign: UserRoundCog, share: Share2, delete: Trash2 };
const NOTE_STYLE = { ERROR: ["bg-danger-soft text-danger", CircleX], WARNING: ["bg-warning-soft text-warning", AlertTriangle], INFO: ["bg-forest-50 text-forest-700", Info] } as const;

function FormScreen({ screen, run, principals }: { screen: Extract<ScreenModel, { kind: "form" }>; run: Run; principals: string[] }) {
  const t = useTranslations("crm");
  const tabs = [...screen.tabs.map((x) => ({ name: x.name, label: x.label })), ...(screen.related.length ? [{ name: "RELATED", label: t("related") }] : [])];
  const [picked, setPicked] = useState<{ tab: string; from: string }>({ tab: screen.activeTab, from: screen.activeTab });
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  // A script may focus another tab; otherwise the one the user chose stays open.
  const wanted = picked.from === screen.activeTab ? picked.tab : screen.activeTab;
  const active = tabs.some((x) => x.name === wanted) ? wanted : (tabs[0]?.name ?? "");

  function act(action: ActionModel) {
    setPrompt(null);
    if (action === "assign" || action === "share" || action === "lose" || action === "resolve" || action === "delete") return setPrompt(action);
    void run(action === "disqualify" ? "deactivate" : action);
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-paper-3 px-3 py-1.5">
        {screen.actions.map((a) => (
          <CommandButton key={a} icon={ACTION_ICONS[a]} tone={a === "delete" ? "danger" : "plain"} onClick={() => act(a)}>
            {t(`actions.${a}`)}
          </CommandButton>
        ))}
        {screen.formType > 2 ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm text-ink-muted">
            <Lock aria-hidden className="h-4 w-4" />
            {t("readOnly")}
          </span>
        ) : null}
      </div>
      {prompt ? <PromptPanel prompt={prompt} title={screen.title} principals={principals} run={run} close={() => setPrompt(null)} /> : null}

      {screen.notes.map((n) => {
        const [style, Icon] = NOTE_STYLE[n.level];
        return (
          <p key={n.id} className={`flex items-start gap-2 border-b border-paper-3 px-4 py-2 text-sm ${style}`}>
            <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            {n.text}
          </p>
        );
      })}

      <div className="flex flex-wrap items-end gap-x-6 gap-y-2 px-4 pt-4">
        <div className="min-w-0">
          <h3 className="break-words font-display text-xl font-bold text-forest-700">
            {screen.title}
            <span className="ml-2 align-middle text-xs font-normal text-ink-soft">{screen.id ? (screen.dirty ? t("unsaved") : t("saved")) : t("notSaved")}</span>
          </h3>
          <p className="text-xs text-ink-soft">
            {screen.label}
            {screen.id ? <span className="ml-2 break-all font-mono">{screen.id}</span> : null}
          </p>
        </div>
        <dl className="ml-auto flex gap-6 text-xs">
          {screen.status ? (
            <div>
              <dt className="text-ink-soft">{t("status")}</dt>
              <dd className="font-semibold text-ink">{screen.status}</dd>
            </div>
          ) : null}
          {screen.owner ? (
            <div>
              <dt className="text-ink-soft">{t("owner")}</dt>
              <dd className="font-semibold text-ink">{screen.owner}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div role="tablist" aria-label={t("tabs")} className="mt-3 flex gap-1 overflow-x-auto border-b border-paper-3 px-4">
        {tabs.map((x) => (
          <button
            key={x.name}
            type="button"
            role="tab"
            aria-selected={active === x.name}
            onClick={() => setPicked({ tab: x.name, from: screen.activeTab })}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold transition ${active === x.name ? "border-gold-500 text-forest-700" : "border-transparent text-ink-muted hover:text-forest-700"}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="space-y-5 p-4">
        {active === "RELATED" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {screen.related.map((r) => (
              <div key={`${r.relationship}`} className="rounded-xl border border-paper-3 p-3">
                <h4 className="text-sm font-semibold text-forest-700">
                  {r.label} <span className="font-normal text-ink-soft">({r.rows.length})</span>
                </h4>
                <p className="font-mono text-[0.68rem] text-ink-soft">{r.relationship}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {r.rows.map((x) => (
                    <li key={x.id}>
                      <button type="button" onClick={() => void run(`open ${r.table} ${x.id}`)} className="text-left text-forest-600 underline-offset-2 hover:underline">
                        {x.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          screen.tabs
            .find((x) => x.name === active)
            ?.sections.map((s) => (
              <fieldset key={s.name} className="rounded-xl border border-paper-3 p-4">
                <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">{s.label}</legend>
                <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {s.fields.filter((f) => f.visible).map((f) => <FieldInput key={`${f.name}:${f.raw ?? f.value}`} field={f} run={run} />)}
                </div>
              </fieldset>
            ))
        )}
      </div>
    </>
  );
}

function PromptPanel({ prompt, title, principals, run, close }: { prompt: Prompt; title: string; principals: string[]; run: Run; close: () => void }) {
  const t = useTranslations("crm");
  const [who, setWho] = useState(principals[0] ?? "");
  const [text, setText] = useState("");
  const [rights, setRights] = useState<string[]>(["read"]);
  const [reason, setReason] = useState("Canceled");
  const command = {
    assign: `assign ${quote(who)}`,
    share: `share ${quote(who)} ${rights.join(",")}`,
    lose: `lose ${quote(reason)}`,
    resolve: `resolve "${text.replace(/["\n\\]/g, " ").trim()}"`,
    delete: "delete",
  }[prompt];
  const ready = prompt === "resolve" ? text.trim() !== "" : prompt === "share" ? rights.length > 0 : true;
  const input = "rounded-lg border border-paper-3 bg-white px-2.5 py-1.5 text-sm";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        close();
        void run(command);
      }}
      className="flex flex-wrap items-center gap-3 border-b border-paper-3 bg-paper px-4 py-3 text-sm"
    >
      <span className="font-semibold text-forest-700">{t(`prompts.${prompt}`, { name: title })}</span>
      {prompt === "assign" || prompt === "share" ? (
        <select aria-label={t("principal")} value={who} onChange={(e) => setWho(e.target.value)} className={input}>
          {principals.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      ) : null}
      {prompt === "share"
        ? ["read", "write", "delete", "append", "assign", "share"].map((r) => (
            <label key={r} className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={rights.includes(r)} onChange={(e) => setRights((list) => (e.target.checked ? [...list, r] : list.filter((x) => x !== r)))} />
              {r}
            </label>
          ))
        : null}
      {prompt === "lose" ? (
        <select aria-label={t("reason")} value={reason} onChange={(e) => setReason(e.target.value)} className={input}>
          <option>Canceled</option>
          <option>Out-Sold</option>
        </select>
      ) : null}
      {prompt === "resolve" ? <input autoFocus aria-label={t("resolution")} placeholder={t("resolution")} value={text} onChange={(e) => setText(e.target.value)} className={`${input} min-w-[14rem] flex-1`} /> : null}
      <span className="ml-auto flex gap-2">
        <button type="submit" disabled={!ready} className={`rounded-full px-4 py-1.5 font-semibold text-white disabled:opacity-50 ${prompt === "delete" ? "bg-danger" : "bg-forest-700 hover:bg-forest-600"}`}>
          {t("confirm")}
        </button>
        <button type="button" onClick={close} aria-label={t("cancel")} className="rounded-full p-1.5 text-ink-muted hover:bg-paper-2">
          <X aria-hidden className="h-4 w-4" />
        </button>
      </span>
    </form>
  );
}

/** One column on a form. What is typed becomes a command when the field loses focus. */
function FieldInput({ field, run }: { field: FieldModel; run: Run }) {
  const t = useTranslations("crm");
  const id = useId();
  const initial = field.raw ?? field.value;
  const [draft, setDraft] = useState(initial);
  const isChoice = field.options !== null && (field.type === "choice" || field.type === "status" || field.type === "state" || field.type === "lookup");
  const base = `w-full rounded-lg border px-2.5 py-1.5 text-sm outline-none transition focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 disabled:border-transparent disabled:bg-paper disabled:text-ink ${
    field.notes.length ? "border-danger" : "border-paper-3 bg-white"
  }`;

  async function commit(value: string) {
    const clean = value.replace(/\s*\n\s*/g, " ").trim();
    if (clean === initial) return setDraft(initial);
    const entry = await run(clean ? `set ${field.name} ${quote(clean)}` : `clear ${field.name}`);
    if (entry?.error) setDraft(initial);
  }

  const options = field.options ?? [];
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="flex items-center gap-1 text-xs font-medium text-ink-muted" title={field.name}>
        {field.label}
        {field.required === "required" ? (
          <span className="text-danger" title={t("required")}>
            *
          </span>
        ) : field.required === "recommended" ? (
          <span className="text-forest-600" title={t("recommended")}>
            +
          </span>
        ) : null}
        {field.disabled ? <Lock aria-hidden className="h-3 w-3 text-ink-soft" /> : null}
        <code className="ml-auto font-mono text-[0.65rem] font-normal text-ink-soft">{field.name}</code>
      </label>
      {isChoice || field.type === "bool" ? (
        <select id={id} disabled={field.disabled} value={field.value} onChange={(e) => void commit(e.target.value)} className={base}>
          {field.type === "bool" ? (
            <>
              <option>No</option>
              <option>Yes</option>
            </>
          ) : (
            <>
              <option value="">---</option>
              {field.value && !options.includes(field.value) ? <option>{field.value}</option> : null}
              {options.map((o, i) => (
                <option key={`${o}${i}`}>{o}</option>
              ))}
            </>
          )}
        </select>
      ) : field.type === "memo" ? (
        <textarea id={id} rows={2} disabled={field.disabled} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => void commit(draft)} className={base} />
      ) : (
        <input
          id={id}
          type={field.type === "datetime" && !/T\d/.test(initial) ? "date" : "text"}
          inputMode={["int", "money", "decimal"].includes(field.type) ? "decimal" : undefined}
          disabled={field.disabled}
          value={field.disabled ? field.value : draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => void commit(draft)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void commit(draft);
          }}
          className={base}
        />
      )}
      {field.notes.map((n, i) => (
        <p key={i} className="mt-1 flex items-start gap-1 text-xs text-danger">
          <CircleX aria-hidden className="mt-0.5 h-3 w-3 shrink-0" />
          {n}
        </p>
      ))}
    </div>
  );
}
