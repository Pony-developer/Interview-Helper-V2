import { aiAgentsModule } from "./cybersecurity-modules/ai-agents";
import { browserDefensesModule } from "./cybersecurity-modules/browser-defenses";
import { cryptoSecretsModule } from "./cybersecurity-modules/crypto-secrets";
import { dataversePlatformModule } from "./cybersecurity-modules/dataverse-platform";
import { dynamicsWebModule } from "./cybersecurity-modules/dynamics-web";
import { foundationsModule } from "./cybersecurity-modules/foundations";
import { identityModule } from "./cybersecurity-modules/identity";
import { securityInterviewModule } from "./cybersecurity-modules/interview";
import { operationsModule } from "./cybersecurity-modules/operations";
import { owaspModule } from "./cybersecurity-modules/owasp";
import { pluginsIntegrationsModule } from "./cybersecurity-modules/plugins-integrations";
import { powerPagesModule } from "./cybersecurity-modules/power-pages";
import { supplyChainModule } from "./cybersecurity-modules/supply-chain";
import { webAttacksModule } from "./cybersecurity-modules/web-attacks";
import type { ModuleDef } from "./types";

/**
 * The "Cybersecurity for Dynamics 365" course: security foundations and threat modelling, the OWASP Top 10, web attacks
 * and browser defences, identity with Microsoft Entra ID, cryptography and secrets, the security of the Dynamics 365
 * web client (form scripts, web resources) and of Power Pages sites, Dataverse platform security and governance,
 * secure plug-ins and integrations, the software supply chain and secure ALM, AI agents, monitoring, incident response
 * and regulations, and a final interview module.
 * Lecture and task texts live in content/course-modules/cybersecurity/<slide>.<en|uk>.md. Practices are plain
 * JavaScript that runs in the learner's browser; check them with:
 *   npx tsx scripts/verify-js-practice.ts [--write]
 */
export const cybersecurityModules: ModuleDef[] = [
  foundationsModule,
  owaspModule,
  webAttacksModule,
  browserDefensesModule,
  identityModule,
  cryptoSecretsModule,
  dynamicsWebModule,
  powerPagesModule,
  dataversePlatformModule,
  pluginsIntegrationsModule,
  supplyChainModule,
  aiAgentsModule,
  operationsModule,
  securityInterviewModule,
];
