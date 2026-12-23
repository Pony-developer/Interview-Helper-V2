import { describe, expect, it, vi } from "vitest";
import { fetchAll, PAGE_SIZE } from "@/lib/supabase/fetch-all";

/** Like the API: returns the requested range, but never more than PAGE_SIZE rows. */
const table = (size: number) => {
  const rows = Array.from({ length: size }, (_, i) => i);
  return vi.fn(async (from: number, to: number) => ({ data: rows.slice(from, Math.min(to + 1, from + PAGE_SIZE)), error: null }));
};

describe("fetchAll", () => {
  it.each([0, 1, PAGE_SIZE - 1, PAGE_SIZE, PAGE_SIZE + 1, 2 * PAGE_SIZE + 5])("reads all of %i rows once, in order", async (size) => {
    expect(await fetchAll(table(size))).toEqual(Array.from({ length: size }, (_, i) => i));
  });

  it("throws the API error instead of returning a partial list", async () => {
    const error = { message: "boom" };
    const page = vi.fn(async (from: number) => (from === 0 ? { data: Array(PAGE_SIZE).fill(0), error: null } : { data: null, error }));
    await expect(fetchAll(page)).rejects.toBe(error);
  });
});
