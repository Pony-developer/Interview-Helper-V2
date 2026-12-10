import type { ModuleDef } from "../types";
import { L, lecture } from "./shared";

export const cheatSheetsModule: ModuleDef = {
  slug: "cheat-sheets",
  title: L("Cheat sheets and glossary", "Шпаргалки та словник"),
  slides: [
    lecture("cheat-language", L("Cheat sheet: the language", "Шпаргалка: мова")),
    lecture("cheat-async-browser", L("Cheat sheet: async code and the browser", "Шпаргалка: асинхронність і браузер")),
    lecture("glossary", L("Glossary: English and Ukrainian", "Словник: англійська та українська")),
  ],
};
