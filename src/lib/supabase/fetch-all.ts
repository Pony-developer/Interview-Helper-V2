/** Rows per request. The API returns at most this many (`max_rows` in supabase/config.toml) and silently drops the rest. */
export const PAGE_SIZE = 1000;

type Page<T> = { data: T[] | null; error: { message: string } | null };

/**
 * Reads every row of a query that may exceed the API's row limit, page by page. The query must have a
 * unique order (end it with a key column), or rows could repeat or go missing between pages.
 *
 * To select rows by many ids, filter through a relation instead of `.in("id", ids)`: the ids travel in
 * the URL, and Supabase rejects URLs over 16 KB (about 400 UUIDs).
 */
export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<Page<T>>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < PAGE_SIZE) return rows;
  }
}
