import {
  clientAdvancedModule,
  clientBestPracticesModule,
  clientModule,
  sampleAppModule,
  webResourcesModule,
} from "./dynamics-crm-modules/client";
import { csharpBasicsModule } from "./dynamics-crm-modules/csharp-basics";
import { fetchDrillsModule } from "./dynamics-crm-modules/fetch-drills";
import { firstPluginsModule } from "./dynamics-crm-modules/first-plugins";
import { firstStepsModule } from "./dynamics-crm-modules/first-steps";
import { jsBasicsModule } from "./dynamics-crm-modules/js-basics";
import { dataMigrationModule } from "./dynamics-crm-modules/data-migration";
import { diagnosticsModule } from "./dynamics-crm-modules/diagnostics";
import { emulatorAppModule, emulatorMakerModule } from "./dynamics-crm-modules/emulator-app";
import { emulatorAsyncModule } from "./dynamics-crm-modules/emulator-async";
import { emulatorClientModule } from "./dynamics-crm-modules/emulator-client";
import { emulatorCodeReadingModule } from "./dynamics-crm-modules/emulator-code-reading";
import { emulatorDataQualityModule } from "./dynamics-crm-modules/emulator-data-quality";
import { emulatorErrorsModule } from "./dynamics-crm-modules/emulator-errors";
import { emulatorEventsProjectModule } from "./dynamics-crm-modules/emulator-events";
import { emulatorFetchModule } from "./dynamics-crm-modules/emulator-fetch";
import { emulatorFinalModule } from "./dynamics-crm-modules/emulator-final";
import { emulatorGymClientModule } from "./dynamics-crm-modules/emulator-gym-client";
import { emulatorGymDataModule } from "./dynamics-crm-modules/emulator-gym-data";
import { emulatorGymFetchModule } from "./dynamics-crm-modules/emulator-gym-fetch";
import { emulatorGymPluginsModule } from "./dynamics-crm-modules/emulator-gym-plugins";
import { emulatorInterviewModule } from "./dynamics-crm-modules/emulator-interview";
import { emulatorKatasModule } from "./dynamics-crm-modules/emulator-katas";
import { emulatorPluginsModule } from "./dynamics-crm-modules/emulator-plugins";
import { emulatorReproModule } from "./dynamics-crm-modules/emulator-repro";
import { emulatorSalesProjectModule, emulatorServiceProjectModule } from "./dynamics-crm-modules/emulator-projects";
import { emulatorSecurityModule } from "./dynamics-crm-modules/emulator-security";
import { emulatorTicketsModule } from "./dynamics-crm-modules/emulator-tickets";
import { emulatorTranslateModule } from "./dynamics-crm-modules/emulator-translate";
import { emulatorWebApiModule } from "./dynamics-crm-modules/emulator-web-api";
import { executeModule } from "./dynamics-crm-modules/execute";
import { extensibilityModule } from "./dynamics-crm-modules/extensibility";
import { interviewModule } from "./dynamics-crm-modules/interview";
import { platformModule } from "./dynamics-crm-modules/platform";
import { pluginFundamentalsModule } from "./dynamics-crm-modules/plugin-fundamentals";
import { pluginQualityModule } from "./dynamics-crm-modules/plugin-quality";
import { powerAutomateModule } from "./dynamics-crm-modules/power-automate";
import { sdkModule } from "./dynamics-crm-modules/sdk";
import { securityModule } from "./dynamics-crm-modules/security";
import { solutionsModule } from "./dynamics-crm-modules/solutions";
import { webApiModule } from "./dynamics-crm-modules/web-api";
import { workflowsModule } from "./dynamics-crm-modules/workflows";
import type { ModuleDef } from "./types";

/**
 * The "Dynamics CRM Development" course: Dataverse, solutions and ALM, the SDK, plug-ins,
 * Custom APIs and integrations, client-side scripting and the security model.
 * Lecture and task texts live in content/course-modules/dynamics-crm/<slide>.<en|uk>.md.
 * The C# practices model the Dataverse SDK in plain C# 7, so they run on Wandbox without NuGet packages:
 *   npx tsx scripts/verify-course-practice.ts      checks the C# practices
 *   npx tsx scripts/verify-sql-practice.ts --write fills in expectedOutput of the SQL practice
 * The "CRM emulator" modules run in the browser on the simulator in src/lib/crm-sim:
 *   npx tsx scripts/verify-crm-practice.ts         checks their practices
 */
export const dynamicsCrmModules: ModuleDef[] = [
  platformModule,
  firstStepsModule,
  emulatorAppModule,
  emulatorMakerModule,
  solutionsModule,
  csharpBasicsModule,
  sdkModule,
  fetchDrillsModule,
  emulatorFetchModule,
  emulatorGymFetchModule,
  emulatorTranslateModule,
  pluginFundamentalsModule,
  firstPluginsModule,
  workflowsModule,
  executeModule,
  pluginQualityModule,
  emulatorPluginsModule,
  emulatorGymPluginsModule,
  emulatorAsyncModule,
  extensibilityModule,
  powerAutomateModule,
  dataMigrationModule,
  jsBasicsModule,
  clientModule,
  clientAdvancedModule,
  clientBestPracticesModule,
  emulatorClientModule,
  emulatorGymClientModule,
  webResourcesModule,
  webApiModule,
  emulatorWebApiModule,
  emulatorGymDataModule,
  emulatorDataQualityModule,
  sampleAppModule,
  securityModule,
  emulatorSecurityModule,
  diagnosticsModule,
  emulatorErrorsModule,
  emulatorTicketsModule,
  emulatorReproModule,
  emulatorKatasModule,
  emulatorSalesProjectModule,
  emulatorServiceProjectModule,
  emulatorEventsProjectModule,
  emulatorFinalModule,
  interviewModule,
  emulatorInterviewModule,
  emulatorCodeReadingModule,
];
