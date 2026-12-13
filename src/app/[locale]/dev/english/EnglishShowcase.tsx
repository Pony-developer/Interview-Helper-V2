"use client";

import { useSyncExternalStore } from "react";
import { EnglishWorkbook } from "@/components/english/EnglishWorkbook";
import { readEnglishSpec } from "@/lib/english";
import { englishDemo } from "@/lib/english/demo";

const noop = () => () => {};

export function EnglishShowcase() {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const { spec, errors } = readEnglishSpec(englishDemo);
  if (!spec) return <pre role="alert">{errors.join("\n")}</pre>;
  if (!hydrated) return <div aria-hidden className="h-96 animate-pulse rounded-3xl bg-paper-2" />;
  return <EnglishWorkbook spec={spec} initial={{}} />;
}
