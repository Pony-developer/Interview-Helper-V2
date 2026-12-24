"use client";

import { Code2, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";
import { CodeEditor } from "@/components/admin/CodeEditor";
import { CRM_SCENARIO_KEYS, CRM_SCENARIOS, SAMPLE_PLUGINS, SAMPLE_SCRIPT, type CrmScenario } from "@/lib/crm-sim/scenarios";
import type { CrmSpec } from "@/lib/crm-sim";
import { CrmWorkbench } from "./CrmWorkbench";
import { useCrm } from "./useCrm";

const noop = () => () => {};
type Kind = "script" | "plugins";

function Sandbox({ scenario }: { scenario: CrmScenario }) {
  const t = useTranslations("crmPlayground");
  const base: Omit<CrmSpec, "checks" | "mode"> = CRM_SCENARIOS[scenario];
  const [kind, setKind] = useState<Kind>(base.plugins ? "plugins" : "script");
  const [code, setCode] = useState<Record<Kind, string>>({ script: base.script ?? "", plugins: base.plugins ?? "" });
  const start = (from: Record<Kind, string>) => ({ spec: { ...base, mode: "app" as const, script: from.script || undefined, plugins: from.plugins || undefined }, commands: [] });
  const [initial] = useState(() => start(code));
  const crm = useCrm(initial);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start gap-3">
        <p className="max-w-3xl flex-1 basis-72 text-sm leading-relaxed text-ink-muted">{t(`scenarioHints.${scenario}`)}</p>
        <button
          type="button"
          onClick={() => crm.restart(start(code))}
          className="inline-flex items-center gap-1.5 rounded-full border border-paper-3 bg-white px-4 py-2 text-sm font-semibold text-forest-700 shadow-card transition hover:border-forest-600"
        >
          <RotateCcw aria-hidden className="h-4 w-4" />
          {t("reset")}
        </button>
      </div>

      <CrmWorkbench crm={crm} toolsHeight="18rem" />

      <details open={scenario === "scripts" || scenario === "plugins"} className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-paper-3">
        <summary className="flex cursor-pointer items-center gap-2 px-5 py-3.5 font-semibold text-forest-700">
          <Code2 aria-hidden className="h-4 w-4 text-gold-600" />
          {t("code")}
        </summary>
        <div className="space-y-3 border-t border-paper-3 p-4">
          <div role="tablist" aria-label={t("code")} className="inline-flex rounded-full bg-paper-2 p-1">
            {(["script", "plugins"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={kind === k}
                onClick={() => setKind(k)}
                className={`rounded-full px-4 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold transition ${kind === k ? "bg-forest-700 text-white" : "text-ink-muted hover:text-forest-700"}`}
              >
                {t(k)}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-muted">{t(`${kind}Note`)}</p>
          <CodeEditor key={kind} value={code[kind]} onChange={(v) => setCode((c) => ({ ...c, [kind]: v }))} language="javascript" rows={12} ariaLabel={t(kind)} />
          {crm.codeError ? <p className="text-sm text-danger">{crm.codeError}</p> : null}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => crm.restart(start(code))} className="rounded-full bg-forest-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-forest-600">
              {t("apply")}
            </button>
            <button
              type="button"
              onClick={() => setCode((c) => ({ ...c, [kind]: kind === "script" ? SAMPLE_SCRIPT : SAMPLE_PLUGINS }))}
              className="rounded-full border border-paper-3 px-5 py-2 text-sm font-semibold text-forest-700 transition hover:border-forest-600"
            >
              {t("sample")}
            </button>
          </div>
        </div>
      </details>
    </div>
  );
}

/** The free CRM sandbox: pick a starting point and click, type or code. */
export function CrmPlayground() {
  const t = useTranslations("crmPlayground");
  const [scenario, setScenario] = useState<CrmScenario>("sales");
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label={t("scenario")} className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-forest-700">{t("scenario")}:</span>
        {CRM_SCENARIO_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={scenario === key}
            onClick={() => setScenario(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ring-1 transition ${
              scenario === key ? "bg-forest-700 text-white ring-forest-700" : "bg-white text-forest-700 ring-paper-3 hover:ring-forest-600"
            }`}
          >
            {t(`scenarios.${key}`)}
          </button>
        ))}
      </div>
      {/* A new key starts a fresh environment for the chosen scenario. */}
      {hydrated ? <Sandbox key={scenario} scenario={scenario} /> : <div aria-hidden className="h-[34rem] animate-pulse rounded-2xl bg-forest-900/90" />}
    </div>
  );
}
