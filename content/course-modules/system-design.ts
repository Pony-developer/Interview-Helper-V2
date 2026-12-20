import { architectureModule } from "./system-design-modules/architecture";
import { buildingBlocksModule } from "./system-design-modules/building-blocks";
import { cachingModule } from "./system-design-modules/caching";
import { casesClassicModule } from "./system-design-modules/cases-classic";
import { casesDataModule } from "./system-design-modules/cases-data";
import { casesTransactionsModule } from "./system-design-modules/cases-transactions";
import { databasesModule } from "./system-design-modules/databases";
import { distributedModule } from "./system-design-modules/distributed";
import { foundationsModule } from "./system-design-modules/foundations";
import { interviewModule } from "./system-design-modules/interview";
import { messagingModule } from "./system-design-modules/messaging";
import { networkingApisModule } from "./system-design-modules/networking-apis";
import { operationsModule } from "./system-design-modules/operations";
import { replicationShardingModule } from "./system-design-modules/replication-sharding";
import { resilienceModule } from "./system-design-modules/resilience";
import { scalingModule } from "./system-design-modules/scaling";
import type { ModuleDef } from "./types";

/**
 * The "System Design" course: the interview framework and estimation, then the building blocks of large systems
 * (networking and APIs, scaling and load balancing, caching, databases, replication and sharding, distributed
 * systems theory, queues and streams, service architecture, resilience, observability, security and delivery,
 * specialised components), a dozen worked case studies and a final interview module.
 * Lecture and task texts live in content/course-modules/system-design/<slide>.<en|uk>.md. Practices are plain
 * JavaScript that runs in the learner's browser; check them with:
 *   npx tsx scripts/verify-js-practice.ts [--write]
 */
export const systemDesignModules: ModuleDef[] = [
  foundationsModule,
  networkingApisModule,
  scalingModule,
  cachingModule,
  databasesModule,
  replicationShardingModule,
  distributedModule,
  messagingModule,
  architectureModule,
  resilienceModule,
  operationsModule,
  buildingBlocksModule,
  casesClassicModule,
  casesDataModule,
  casesTransactionsModule,
  interviewModule,
];
