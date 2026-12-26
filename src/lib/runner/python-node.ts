import { mkdirSync } from "node:fs";
import path from "node:path";
import { loadPyodide } from "pyodide";
import { loadPythonPackages, PYTHON_ENV, runPython, type PythonRunResult } from "./python";

/**
 * Runs a Python practice in Node the way the learner's browser does: in a new interpreter. Used by
 * scripts/verify-python-practice.ts and the unit tests. The interpreter comes from node_modules; packages such
 * as pydantic are downloaded once from the CDN and kept in node_modules/.cache/pyodide.
 */
export async function runPythonInNode(code: string): Promise<PythonRunResult> {
  const packageCacheDir = path.join(process.cwd(), "node_modules", ".cache", "pyodide");
  mkdirSync(packageCacheDir, { recursive: true });
  const py = await loadPyodide({ env: PYTHON_ENV, packageCacheDir });
  await loadPythonPackages(py, code);
  return runPython(py, code);
}
