/**
 * The Python practice runner (src/lib/runner/python.ts). Every Python practice of the courses is checked with
 *   npx tsx scripts/verify-python-practice.ts [--write]
 * and, one by one, in the tests of the course (content/course-modules/python-modules/practices-*.test.ts).
 */
import { version } from "pyodide";
import { describe, expect, it } from "vitest";
import { PYODIDE_VERSION } from "@/lib/runner/python";
import { runPythonInNode as run } from "@/lib/runner/python-node";

describe("runPython", { timeout: 30_000 }, () => {
  it("tests the same Pyodide that browsers download", () => {
    expect(PYODIDE_VERSION).toBe(version);
  });

  it("runs a program that only mentions FastAPI", async () => {
    expect(await run('print("uv add fastapi")')).toEqual({ status: "ok", output: "uv add fastapi\n", error: null });
  });

  it("runs a program as __main__ and prints like Python", async () => {
    expect(
      await run(`
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int = 0

def main():
    print(Point(1), [1, "a", None, True], 7 / 2, sep=" | ")

if __name__ == "__main__":
    main()
`),
    ).toEqual({ status: "ok", output: "Point(x=1, y=0) | [1, 'a', None, True] | 3.5\n", error: null });
  });

  it("reports errors with the learner's lines only, and keeps what was printed", async () => {
    const result = await run("print(1)\ndef f():\n    return {}['key']\nf()");
    expect(result).toMatchObject({ status: "ok", output: "1\n" });
    const error = result.status === "ok" ? result.error : "";
    expect(error).toMatch(/^Traceback \(most recent call last\):\n {2}File "main\.py", line 4, in <module>\n {4}f\(\)/);
    expect(error).toMatch(/KeyError: 'key'$/);
    expect(error).not.toContain("<exec>");
  });

  it("reports syntax errors, top-level await included", async () => {
    expect(await run("x = (1,\nprint(x")).toMatchObject({ status: "syntax-error", message: expect.stringContaining('File "main.py", line') });
    expect(await run("import asyncio\nawait asyncio.sleep(0)")).toMatchObject({ status: "syntax-error", message: expect.stringContaining("'await' outside function") });
  });

  it("runs asyncio.run at the top level and cancels tasks left behind", async () => {
    const result = await run(`
import asyncio

async def forever():
    try:
        while True:
            await asyncio.sleep(0.001)
    except asyncio.CancelledError:
        print("cancelled")
        raise

async def main():
    task = asyncio.create_task(forever())
    async with asyncio.TaskGroup() as group:
        a = group.create_task(asyncio.sleep(0.02, "slow"))
        b = group.create_task(asyncio.sleep(0.01, "fast"))
    return a.result(), b.result()

if __name__ == "__main__":
    print(asyncio.run(main()))
`);
    expect(result).toEqual({ status: "ok", output: "cancelled\n('slow', 'fast')\n", error: null });
  });

  it("explains what isn't available and how a program ended", async () => {
    expect(await run("input('Name: ')")).toMatchObject({ error: expect.stringContaining("input() isn't available") });
    expect(await run("import sys\nprint('bye')\nsys.exit()")).toEqual({ status: "ok", output: "bye\n", error: null });
    expect(await run("import sys\nsys.exit(3)")).toMatchObject({ error: "SystemExit: 3" });
  });

  it("knows time zones", async () => {
    const code = 'from datetime import datetime, timezone\nfrom zoneinfo import ZoneInfo\nprint(datetime(2026, 7, 1, 9, tzinfo=timezone.utc).astimezone(ZoneInfo("Europe/Kyiv")))';
    expect(await run(code)).toEqual({ status: "ok", output: "2026-07-01 12:00:00+03:00\n", error: null });
  });

  it("serves a FastAPI application with plain def endpoints", async () => {
    const result = await run(`
import asyncio
import httpx
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class Item(BaseModel):
    price: float = Field(gt=0)

@app.post("/items", status_code=201)
def create(item: Item):
    return {"doubled": item.price * 2}

async def main():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        for price in (2, -1):
            r = await client.post("/items", json={"price": price})
            print(r.status_code, list(r.json()))

asyncio.run(main())
`);
    expect(result).toEqual({ status: "ok", output: "201 ['doubled']\n422 ['detail']\n", error: null });
  });
});
