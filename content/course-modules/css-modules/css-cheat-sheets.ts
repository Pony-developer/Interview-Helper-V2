import type { ModuleDef } from "../types";
import { L, lecture } from "./shared";

export const cssCheatSheetsModule: ModuleDef = {
  slug: "css-cheat-sheets",
  title: L("Cheat sheets", "Шпаргалки"),
  slides: [
    lecture("cheat-selectors", L("Selectors and specificity", "Селектори та специфічність")),
    lecture("cheat-layout", L("Flexbox, Grid and position", "Flexbox, Grid і позиціонування")),
    lecture("cheat-recipes", L("Ready recipes", "Готові рецепти")),
    lecture("cheat-glossary", L("A glossary", "Словник термінів")),
  ],
};
