"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Match, Sort } from "@/components/english/Boards";
import { Workbook, type Play, type WorkbookProps } from "@/components/exercise/Workbook";
import { checkLogic, type LogicSpec, type Section } from "@/lib/logic";
import { Assign, Formula } from "./Formulas";
import { Answer, Choice } from "./Items";
import { Rich } from "./parts";
import { Proof } from "./Proof";
import { Bisect, Grid, Order, Probe } from "./Puzzles";
import { BlankTable, TruthTable } from "./Tables";
import { Venn, WorldBoard } from "./Worlds";

/* eslint-disable @typescript-eslint/no-explicit-any -- each playground narrows its own section */
const PLAYGROUNDS: Record<Section["kind"], (p: Play & { section: any }) => ReactNode> = {
  "truth-table": TruthTable,
  formula: Formula,
  assign: Assign,
  proof: Proof,
  world: WorldBoard,
  venn: Venn,
  grid: Grid,
  order: Order,
  table: BlankTable,
  answer: Answer,
  choice: Choice,
  sort: Sort,
  match: Match,
  bisect: Bisect,
  probe: Probe,
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** A logic exercise: its sections, each in its own playground, and one "Check" for all of them. */
export function LogicWorkbook({ spec, ...props }: WorkbookProps & { spec: LogicSpec }) {
  const t = useTranslations("course.logic");
  const locale = useLocale() === "uk" ? "uk" : "en";
  return (
    <Workbook
      {...props}
      sections={spec.sections}
      check={(answers) => checkLogic(spec, answers)}
      head={(s) => ({
        title: <Rich text={typeof s.instructions === "string" ? s.instructions : s.instructions[locale]} />,
        example: s.example ? <Rich text={s.example} /> : undefined,
        kind: t(`kinds.${s.kind}`),
      })}
      play={(section, play) => {
        const Playground = PLAYGROUNDS[section.kind];
        return <Playground section={section} {...play} />;
      }}
    />
  );
}
