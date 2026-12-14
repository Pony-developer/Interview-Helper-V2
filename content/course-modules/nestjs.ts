import { beyondHttpModule } from "./nestjs-modules/beyond-http";
import { controllersModule } from "./nestjs-modules/controllers";
import { databasesModule } from "./nestjs-modules/databases";
import { gettingStartedModule } from "./nestjs-modules/getting-started";
import { interceptorsFiltersModule } from "./nestjs-modules/interceptors-filters";
import { lifecycleConfigModule } from "./nestjs-modules/lifecycle-config";
import { middlewareGuardsModule } from "./nestjs-modules/middleware-guards";
import { modulesModule } from "./nestjs-modules/modules";
import { nestInterviewModule } from "./nestjs-modules/nestjs-interview";
import { pipesValidationModule } from "./nestjs-modules/pipes-validation";
import { providersModule } from "./nestjs-modules/providers";
import { testingModule } from "./nestjs-modules/testing";
import type { ModuleDef } from "./types";

/**
 * The "NestJS" course: building Node.js backends with NestJS, from the first controller to dependency injection,
 * modules, the request pipeline (middleware, guards, interceptors, pipes, filters), configuration, databases,
 * testing and production, and a final interview module. Lecture and task texts live in
 * content/course-modules/nestjs/<slide>.<en|uk>.md. Practices are one-file Nest applications that run on the
 * NestJS simulator in the browser (src/lib/nest-sim); check them with:
 *   npx tsx scripts/verify-js-practice.ts
 */
export const nestjsModules: ModuleDef[] = [
  gettingStartedModule,
  controllersModule,
  providersModule,
  modulesModule,
  pipesValidationModule,
  middlewareGuardsModule,
  interceptorsFiltersModule,
  lifecycleConfigModule,
  databasesModule,
  testingModule,
  beyondHttpModule,
  nestInterviewModule,
];
