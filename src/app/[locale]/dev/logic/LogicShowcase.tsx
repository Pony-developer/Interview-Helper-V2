"use client";

import { useSyncExternalStore } from "react";
import { LogicWorkbook } from "@/components/logic/LogicWorkbook";
import { readLogicSpec } from "@/lib/logic";
import { logicDemo } from "@/lib/logic/demo";

const noop = () => () => {};
const { spec, errors } = readLogicSpec(logicDemo);

export function LogicShowcase() {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  if (!spec) return <pre role="alert">{errors.join("\n")}</pre>;
  if (!hydrated) return <div aria-hidden className="h-96 animate-pulse rounded-3xl bg-paper-2" />;
  return <LogicWorkbook spec={spec} initial={{}} />;
}
