/**
 * A practice is the body of a function (src/lib/runner/js.ts), so it can't contain import or export
 * statements. For programs that use the NestJS simulator, the compiled imports become calls to
 * `__nestRequire` and the `export` keywords are dropped.
 */

/** Packages served by the simulator; importing any of them switches a TypeScript practice to Nest mode. */
const NEST_IMPORT = /^\s*import\s[^;]*?from\s*["'](@nestjs\/[\w-]+|class-validator|class-transformer|supertest)["']|^\s*import\s*["']reflect-metadata["']/m;

export const usesNestSim = (source: string) => NEST_IMPORT.test(source);

function bindings(clause: string, module: string) {
  const out: string[] = [];
  const req = `__nestRequire(${JSON.stringify(module)})`;
  let rest = clause.trim();
  const ns = /^(?:([\w$]+)\s*,\s*)?\*\s+as\s+([\w$]+)$/.exec(rest);
  if (ns) {
    if (ns[1]) out.push(`const ${ns[1]} = ${req}.default;`);
    out.push(`const ${ns[2]} = ${req};`);
    return out.join(" ");
  }
  const def = /^([\w$]+)\s*(?:,|$)/.exec(rest);
  if (def) {
    out.push(`const ${def[1]} = ${req}.default;`);
    rest = rest.slice(def[0].length).trim();
  }
  const named = /^\{([\s\S]*)\}$/.exec(rest);
  if (named) {
    const parts = named[1]
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => p.replace(/^([\w$]+)\s+as\s+([\w$]+)$/, "$1: $2"));
    if (parts.length) out.push(`const { ${parts.join(", ")} } = ${req};`);
  }
  return out.join(" ");
}

/** Rewrites the compiled ES module syntax into plain statements. */
export function rewriteModules(js: string) {
  return js
    .replace(/^import\s+([\s\S]*?)\s+from\s*["']([^"']+)["'];?[ \t]*$/gm, (_, clause: string, module: string) => bindings(clause, module))
    .replace(/^import\s*["']([^"']+)["'];?[ \t]*$/gm, (_, module: string) => `__nestRequire(${JSON.stringify(module)});`)
    .replace(/^export\s*\{[^}]*\}\s*;?[ \t]*$/gm, "")
    .replace(/^export\s+\*\s+from\s*["'][^"']+["'];?[ \t]*$/gm, "")
    .replace(/^export\s+default\s+(?=(?:async\s+)?(?:class|function)\b)/gm, "")
    .replace(/^export\s+default\s+/gm, "const __default = ")
    .replace(/^export\s+(?=(?:declare\s+)?(?:async\s+)?(?:abstract\s+)?(?:class|function|const|let|var|enum)\b)/gm, "");
}
