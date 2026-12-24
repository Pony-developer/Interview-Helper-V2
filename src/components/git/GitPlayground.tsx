"use client";

import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PLAYGROUND_SCENARIOS, SCENARIO_KEYS, type PlaygroundScenario } from "@/lib/git-sim/scenarios";
import { GitWorkbench, useGitSession } from "./GitWorkbench";

function Sandbox({ scenario }: { scenario: PlaygroundScenario }) {
  const t = useTranslations("gitPlayground");
  const session = useGitSession(PLAYGROUND_SCENARIOS[scenario]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start gap-3">
        <p className="max-w-3xl flex-1 basis-72 text-sm leading-relaxed text-ink-muted">{t(`scenarioHints.${scenario}`)}</p>
        <button
          type="button"
          onClick={() => session.reset()}
          className="inline-flex items-center gap-1.5 rounded-full border border-paper-3 bg-white px-4 py-2 text-sm font-semibold text-forest-700 shadow-card transition hover:border-forest-600"
        >
          <RotateCcw aria-hidden className="h-4 w-4" />
          {t("reset")}
        </button>
      </div>
      <GitWorkbench session={session} terminalHeight="30rem" autoFocus />
    </div>
  );
}

/** The free Git sandbox: pick a starting repository and type any command. */
export function GitPlayground() {
  const t = useTranslations("gitPlayground");
  const [scenario, setScenario] = useState<PlaygroundScenario>("empty");
  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label={t("scenario")} className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-forest-700">{t("scenario")}:</span>
        {SCENARIO_KEYS.map((key) => (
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
      {/* A new key rebuilds the session from the chosen scenario's setup script. */}
      <Sandbox key={scenario} scenario={scenario} />
    </div>
  );
}
