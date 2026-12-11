import type { ModuleDef } from "../types";
import { L, lecture } from "./shared";

export const htmlCheatSheetsModule: ModuleDef = {
  slug: "html-cheat-sheets",
  title: L("Cheat sheets", "Шпаргалки"),
  slides: [
    lecture("html-cheat-tags", L("All the tags", "Усі теги")),
    lecture("html-cheat-forms", L("Forms", "Форми")),
    lecture("html-cheat-head", L("A ready page and check lists", "Готова сторінка й переліки")),
    lecture("html-glossary", L("A glossary", "Словник термінів")),
  ],
};
