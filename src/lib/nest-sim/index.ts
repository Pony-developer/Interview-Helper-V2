/**
 * The NestJS simulator: enough of @nestjs/common, @nestjs/core and @nestjs/testing (plus class-validator,
 * class-transformer, @nestjs/config, @nestjs/mapped-types and supertest) to run a one-file Nest application
 * in a Web Worker. TypeScript practices that import "@nestjs/..." are compiled with legacy decorators and
 * decorator metadata (src/lib/runner/ts.ts), and their imports are served by `createNestRuntime().require`.
 * HTTP requests never leave the page: the router (http.ts) handles them in memory.
 */
import * as rxjs from "rxjs";
import { appHooks, NestApplication, NestApplicationContext, NestFactory, Test, TestingModule, TestingModuleBuilder, MiddlewareConsumer, type NestApplication as App } from "./application";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE, ContextIdFactory, INQUIRER, ModuleRef, REQUEST } from "./container";
import * as decorators from "./decorators";
import * as exceptions from "./exceptions";
import { ClassSerializerInterceptor, ConfigModule, ConfigService, IntersectionType, OmitType, PartialType, PickType, registerAs, request, SerializeOptions, swagger } from "./extras";
import { BaseExceptionFilter, ExecutionContextHost, HttpAdapterHost } from "./http";
import { ConsoleLogger, Logger, resetLogger } from "./logger";
import * as pipes from "./pipes";
import { installReflectMetadata } from "./reflect";
import { Reflector } from "./reflector";
import * as transformer from "./transformer";
import * as validator from "./validator";

const { META: _meta, isForwardRef: _isForwardRef, ...commonDecorators } = decorators;
const { EXCEPTION_BY_STATUS: _byStatus, exceptionFor: _exceptionFor, STATUS_TEXT: _statusText, ...commonExceptions } = exceptions;

const common = {
  ...commonDecorators,
  ...commonExceptions,
  ...pipes,
  Logger,
  ConsoleLogger,
  ClassSerializerInterceptor,
  SerializeOptions,
  StreamableFile: class StreamableFile {},
  MiddlewareConsumer,
};

const core = {
  NestFactory,
  Reflector,
  ModuleRef,
  ContextIdFactory,
  BaseExceptionFilter,
  HttpAdapterHost,
  ExecutionContextHost,
  NestApplication,
  NestApplicationContext,
  APP_GUARD,
  APP_PIPE,
  APP_INTERCEPTOR,
  APP_FILTER,
  REQUEST,
  INQUIRER,
};

const supertest = Object.assign(request, { default: request });

const MODULES: Record<string, unknown> = {
  "@nestjs/common": common,
  "@nestjs/core": core,
  "@nestjs/testing": { Test, TestingModule, TestingModuleBuilder },
  "@nestjs/config": { ConfigModule, ConfigService, registerAs },
  "@nestjs/mapped-types": { PartialType, PickType, OmitType, IntersectionType },
  "@nestjs/swagger": swagger,
  // Types only: imported for `Request`/`Response` annotations, which disappear when compiled.
  "@nestjs/platform-express": {},
  express: {},
  "class-validator": validator,
  "class-transformer": transformer,
  supertest,
  rxjs,
  "rxjs/operators": rxjs,
  "reflect-metadata": {},
};

export const NEST_SIM_MODULES = Object.keys(MODULES);

export type NestRuntime = { require(name: string): unknown };

/**
 * One runtime per program run. `print` is the program's console.log, so Nest's logs appear in its output;
 * `onListen` receives the application that called listen() (the playground sends it requests).
 */
export function createNestRuntime(options: { print: (...args: unknown[]) => void; onListen?: (app: App) => void }): NestRuntime {
  installReflectMetadata();
  resetLogger(options.print);
  appHooks.onListen = options.onListen ?? null;
  return {
    require(name: string) {
      if (name in MODULES) return MODULES[name];
      if (name.startsWith(".") || name.startsWith("/"))
        throw new Error(`Cannot import "${name}": the sandbox runs one file, so declare everything in it instead of importing it.`);
      throw new Error(`Cannot find module "${name}": the NestJS sandbox provides ${NEST_SIM_MODULES.filter((m) => !["express", "reflect-metadata"].includes(m)).join(", ")}.`);
    },
  };
}
