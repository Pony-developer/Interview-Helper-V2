"use client";

import { useTranslations } from "next-intl";
import { CrmApp } from "./CrmApp";
import { CrmTools } from "./CrmTools";
import type { Crm } from "./useCrm";

/** The emulator: the app on top, the developer tools below it. */
export function CrmWorkbench({ crm, toolsHeight }: { crm: Crm; toolsHeight?: string }) {
  const t = useTranslations("crm");
  if (!crm.model)
    return crm.failure ? (
      <p role="alert" className="rounded-2xl bg-danger-soft p-5 text-sm text-danger">
        {t(`failure.${crm.failure}`)}
      </p>
    ) : (
      <div aria-busy="true" className="grid h-[26rem] animate-pulse place-items-center rounded-2xl bg-forest-900/90 text-sm text-forest-100">
        {t("loading")}
      </div>
    );
  return (
    <div className="space-y-3">
      {crm.failure ? (
        <p role="alert" className="rounded-xl bg-warning-soft px-4 py-2.5 text-sm text-warning">
          {t(`failure.${crm.failure}`)}
        </p>
      ) : null}
      <CrmApp model={crm.model} run={crm.run} />
      <CrmTools model={crm.model} run={crm.run} height={toolsHeight} />
    </div>
  );
}
