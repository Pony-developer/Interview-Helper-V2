/**
 * Turns a TypeScript practice into JavaScript that runJs (./js.ts) can execute: types are erased, enums,
 * namespaces, parameter properties and decorators become plain JavaScript. Types are not checked: like
 * `tsc --noCheck` or Node's type stripping, a program with a type error still runs, and the practice is
 * graded by what it prints. The compiler is loaded on the first call only, so JavaScript practices never
 * download it. Used by the browser worker (js-worker.ts) and by scripts/verify-js-practice.ts.
 */
export type TsTranspileResult = { ok: true; code: string } | { ok: false; message: string };

export async function transpileTs(source: string): Promise<TsTranspileResult> {
  const ts = (await import("typescript")).default;
  const out = ts.transpileModule(source, {
    reportDiagnostics: true,
    compilerOptions: {
      // ES2022 keeps classes, private fields and top-level await native, but lowers decorators.
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      // A practice is the body of an async function (see js.ts), so top-level await must parse.
      moduleDetection: ts.ModuleDetectionKind.Force,
      useDefineForClassFields: true,
    },
  });
  const first = out.diagnostics?.find((d) => d.category === ts.DiagnosticCategory.Error);
  if (first) {
    const text = ts.flattenDiagnosticMessageText(first.messageText, "\n");
    const where = first.file && first.start !== undefined ? first.file.getLineAndCharacterOfPosition(first.start) : null;
    return { ok: false, message: where ? `${text} (line ${where.line + 1}, column ${where.character + 1})` : text };
  }
  // Module detection adds an empty export, which isn't valid inside a function body.
  return { ok: true, code: out.outputText.replace(/^export \{\};\s*$/m, "") };
}
