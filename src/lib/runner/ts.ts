/**
 * Turns a TypeScript practice into JavaScript that runJs (./js.ts) can execute: types are erased, enums,
 * namespaces, parameter properties and decorators become plain JavaScript. Types are not checked: like
 * `tsc --noCheck` or Node's type stripping, a program with a type error still runs, and the practice is
 * graded by what it prints. The compiler is loaded on the first call only, so JavaScript practices never
 * download it. Used by the browser worker (js-worker.ts) and by scripts/verify-js-practice.ts.
 *
 * A program that imports "@nestjs/..." (or class-validator, class-transformer, supertest) runs on the NestJS
 * simulator (src/lib/nest-sim): it is compiled like a Nest project (experimentalDecorators,
 * emitDecoratorMetadata, no define semantics for fields) and its imports become `__nestRequire(...)` calls,
 * which the caller must provide (see `nest` in the result).
 */
import { rewriteModules, usesNestSim } from "../nest-sim/transform";

export type TsTranspileResult = { ok: true; code: string; nest: boolean } | { ok: false; message: string };

export async function transpileTs(source: string): Promise<TsTranspileResult> {
  const ts = (await import("typescript")).default;
  const nest = usesNestSim(source);
  const out = ts.transpileModule(source, {
    reportDiagnostics: true,
    compilerOptions: {
      // ES2022 keeps classes, private fields and top-level await native, but lowers decorators.
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      // A practice is the body of an async function (see js.ts), so top-level await must parse.
      moduleDetection: ts.ModuleDetectionKind.Force,
      useDefineForClassFields: !nest,
      // Nest reads constructor parameter types from decorator metadata, as in a project made by the Nest CLI.
      ...(nest ? { experimentalDecorators: true, emitDecoratorMetadata: true } : {}),
    },
  });
  const first = out.diagnostics?.find((d) => d.category === ts.DiagnosticCategory.Error);
  if (first) {
    const text = ts.flattenDiagnosticMessageText(first.messageText, "\n");
    const where = first.file && first.start !== undefined ? first.file.getLineAndCharacterOfPosition(first.start) : null;
    return { ok: false, message: where ? `${text} (line ${where.line + 1}, column ${where.character + 1})` : text };
  }
  // Module detection adds an empty export, which isn't valid inside a function body.
  if (nest) return { ok: true, code: rewriteModules(out.outputText), nest };
  return { ok: true, code: out.outputText.replace(/^export \{\};\s*$/m, ""), nest };
}
