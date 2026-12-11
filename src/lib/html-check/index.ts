/**
 * Checks for "html" practices: the learner writes markup, and a list of rules says what it must contain.
 * The markup is first read like a validator would (./lint), then parsed into an inert document (DOMParser:
 * no scripts, no network), so any markup with the right meaning passes.
 *
 * The checklist lives in the slide's `setup` as JSON (HtmlSpec), so learners see what is checked; the
 * "output" that the server grades is one line per check ("[x] id" or "[ ] id").
 *
 * A check is met when all of its rules are. Rules are strings:
 *   nav > ul                    at least one element matches the selector
 *   ! center                    nothing matches
 *   3 li          2+ section    exactly three match; at least two match
 *   img => [alt]                something matches, and every match also matches the second selector
 *   h1 >> p                     the first match of one stands before the first match of the other
 *   h1 ~ /mars/i                the text of some match fits the regular expression (spaces are collapsed)
 *   a !~ /click here/i          the text of no match does
 *   name(button) ~ /close/i     the same for the accessible name: aria-labelledby, aria-label, alt, label or text
 *   doctype()                   <!DOCTYPE html> is there
 *   headings()                  exactly one h1, and no heading level is skipped
 *   labels(input)               every match has an accessible name
 *   refs(a, href)               every id the attribute mentions exists (several ids, "#id" too)
 *   grid(table, 3x4)            3 columns and 4 rows, with no holes or overlaps after colspan and rowspan
 *   sends(form, a=1&b=2)        the form, submitted as it stands, sends exactly this
 *   accepts(#zip, 01001)        the field is valid with this value; rejects(…) is the opposite
 *   json(script, @type=Person)  the JSON in the first match has this value (a path with dots; "*" is any value)
 *   source /re/   source !/re/  a search in the source without comments
 */
import type { Localized } from "@content/course-modules/types";
import { lintHtml, type HtmlProblem } from "./lint";

export type { HtmlProblem } from "./lint";
export type HtmlCheck = { id: string; label: Localized; rules: string[] };
export type HtmlSpec = { checks: HtmlCheck[] };
export type HtmlRun =
  | { ok: true; results: { id: string; label: Localized; ok: boolean }[]; output: string; passed: boolean }
  /** The markup is broken in a way that browsers would silently repair. */
  | { ok: false; problem: HtmlProblem };

/** Reads the checklist from a slide's `setup`; null when it isn't valid. */
export function parseHtmlSpec(setup: string): HtmlSpec | null {
  try {
    const s = JSON.parse(setup) as HtmlSpec;
    if (!Array.isArray(s.checks) || s.checks.length === 0) return null;
    for (const c of s.checks)
      if (typeof c.id !== "string" || !c.label?.en || !c.label.uk || !Array.isArray(c.rules) || c.rules.length === 0) return null;
    return s;
  } catch {
    return null;
  }
}

/** What fully correct markup prints: the `expectedOutput` of an HTML practice. */
export const passingHtmlOutput = (checks: Pick<HtmlCheck, "id">[]) => checks.map((c) => `[x] ${c.id}`).join("\n");

// ── Rules ───────────────────────────────────────────────────────────────────

const squash = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

/** Selects by CSS; `template` content is searched as well, because it isn't a part of the document. */
function all(doc: Document, selector: string): Element[] {
  const found = [...doc.querySelectorAll(selector)];
  for (const t of doc.querySelectorAll("template")) found.push(...t.content.querySelectorAll(selector));
  return found;
}

/** A simplified accessible name, enough for practice markup. */
function nameOf(el: Element): string {
  const doc = el.ownerDocument;
  const byId = squash(
    (el.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .map((id) => (id ? doc.getElementById(id)?.textContent : ""))
      .join(" "),
  );
  if (byId) return byId;
  const aria = squash(el.getAttribute("aria-label"));
  if (aria) return aria;
  if (el.matches("img, input[type=image], area")) return squash(el.getAttribute("alt"));
  if (el.matches("input[type=submit], input[type=button], input[type=reset]")) return squash(el.getAttribute("value"));
  if (el.matches("input, select, textarea, meter, progress, output")) {
    const label = (el.id ? [...doc.querySelectorAll("label")].find((l) => l.htmlFor === el.id) : undefined) ?? el.closest("label");
    return squash(label?.textContent) || squash(el.getAttribute("title"));
  }
  const own = el.matches("fieldset")
    ? el.querySelector(":scope > legend")
    : el.matches("table")
      ? el.querySelector(":scope > caption")
      : el.matches("figure")
        ? el.querySelector(":scope > figcaption")
        : el.matches("svg")
          ? el.querySelector(":scope > title")
          : null;
  if (own) return squash(own.textContent);
  if (el.matches("fieldset, table, figure, svg, nav, section, aside, dialog, iframe, form, main")) return squash(el.getAttribute("title"));
  const clone = el.cloneNode(true) as Element;
  for (const hidden of clone.querySelectorAll("[aria-hidden=true], [hidden]")) hidden.remove();
  for (const img of clone.querySelectorAll("img[alt]")) img.replaceWith(` ${img.getAttribute("alt")} `);
  return squash(clone.textContent) || squash(el.getAttribute("title"));
}

function headingsInOrder(doc: Document) {
  const levels = [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) => Number(h.tagName[1]));
  return levels[0] === 1 && levels.filter((l) => l === 1).length === 1 && levels.every((l, i) => i === 0 || l <= levels[i - 1] + 1);
}

/** The size of a table in cells, or null when rows differ in width or spans overlap. */
function tableSize(table: Element): { cols: number; rows: number } | null {
  const rows = [...(table as HTMLTableElement).rows];
  const taken: boolean[][] = rows.map(() => []);
  for (const [r, row] of rows.entries()) {
    let c = 0;
    for (const cell of row.cells) {
      while (taken[r][c]) c++;
      for (let y = r; y < r + cell.rowSpan; y++)
        for (let x = c; x < c + cell.colSpan; x++) {
          if (!taken[y] || taken[y][x]) return null;
          taken[y][x] = true;
        }
      c += cell.colSpan;
    }
  }
  const cols = taken[0]?.length ?? 0;
  // `includes` sees the holes of a sparse array as undefined.
  return taken.every((row) => row.length === cols && !row.includes(undefined as never)) ? { cols, rows: rows.length } : null;
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function validWith(doc: Document, selector: string, value: string): boolean | null {
  const el = doc.querySelector(selector) as Field | null;
  if (!el?.validity) return null;
  const before = el.value;
  el.value = value;
  // `maxlength` and `minlength` only judge what a person types, so they are compared here.
  const [min, max] = ["minlength", "maxlength"].map((a) => Number(el.getAttribute(a) ?? NaN));
  const valid = el.validity.valid && !(value && value.length < min) && !(value.length > max);
  // Browsers drop what a field can't hold ("abc" in a number field), so the value counts as wrong.
  const kept = el.value === value || !value;
  el.value = before;
  return valid && kept;
}

function sends(doc: Document, selector: string): string | null {
  const form = doc.querySelector(selector);
  if (!form || form.tagName !== "FORM") return null;
  const pairs = [...new FormData(form as HTMLFormElement)].map(([k, v]) => `${k}=${typeof v === "string" ? v : ""}`);
  return pairs.join("&");
}

function jsonValue(text: string, path: string): unknown {
  return path.split(".").reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], JSON.parse(text));
}

/** Splits "a, b" at the last comma, or at the first one when the second part may hold commas. */
function pair(args: string, at: "first" | "last" = "last"): [string, string] {
  const i = at === "first" ? args.indexOf(",") : args.lastIndexOf(",");
  return i === -1 ? [args.trim(), ""] : [args.slice(0, i).trim(), args.slice(i + 1).trim()];
}

function checkFunction(doc: Document, fn: string, args: string): boolean {
  switch (fn) {
    case "doctype":
      return doc.doctype?.name === "html";
    case "headings":
      return headingsInOrder(doc);
    case "labels": {
      const found = all(doc, args);
      return found.length > 0 && found.every((el) => nameOf(el) !== "");
    }
    case "refs": {
      const [selector, attribute] = pair(args);
      const found = all(doc, selector);
      return (
        found.length > 0 &&
        found.every((el) => {
          const ids = squash(el.getAttribute(attribute)).split(" ").filter(Boolean);
          return ids.length > 0 && ids.every((id) => doc.getElementById(decodeURIComponent(id.replace(/^#/, ""))));
        })
      );
    }
    case "grid": {
      const [selector, size] = pair(args);
      const table = doc.querySelector(selector);
      const actual = table && tableSize(table);
      return !!actual && `${actual.cols}x${actual.rows}` === size;
    }
    case "sends": {
      const [selector, expected] = pair(args, "first");
      return sends(doc, selector) === expected;
    }
    case "accepts":
      return validWith(doc, ...pair(args, "first")) === true;
    case "rejects":
      return validWith(doc, ...pair(args, "first")) === false;
    case "json": {
      const [selector, test] = pair(args, "first");
      const eq = test.indexOf("=");
      try {
        const value = jsonValue(doc.querySelector(selector)?.textContent ?? "", test.slice(0, eq));
        return test.slice(eq + 1) === "*" ? value !== undefined && value !== "" : String(value) === test.slice(eq + 1);
      } catch {
        return false;
      }
    }
    default:
      throw new Error(`unknown function ${fn}`);
  }
}

function checkRule(doc: Document, rule: string, code: string): boolean {
  const source = /^source\s+(!)?\/(.*)\/(i?)$/.exec(rule);
  if (source) return new RegExp(source[2], `m${source[3]}`).test(code) !== Boolean(source[1]);

  const text = /^(.*?)\s+(!)?~\s+\/(.*)\/(i?)$/.exec(rule);
  if (text) {
    const name = /^name\((.*)\)$/.exec(text[1]);
    const found = all(doc, name ? name[1] : text[1]);
    const some = found.some((el) => new RegExp(text[3], text[4]).test(name ? nameOf(el) : squash(el.textContent)));
    return text[2] ? found.length > 0 && !some : some;
  }

  const fn = /^([a-z]+)\((.*)\)$/.exec(rule);
  if (fn) return checkFunction(doc, fn[1], fn[2]);

  const every = rule.split(" => ");
  if (every.length === 2) {
    const found = all(doc, every[0]);
    return found.length > 0 && found.every((el) => el.matches(every[1]));
  }
  const order = rule.split(" >> ");
  if (order.length === 2) {
    const [a, b] = order.map((s) => doc.querySelector(s));
    return !!a && !!b && Boolean(a.compareDocumentPosition(b) & 4 /* following */);
  }
  const count = /^(\d+)(\+)?\s+(.*)$/.exec(rule);
  if (count) {
    const n = all(doc, count[3]).length;
    return count[2] ? n >= Number(count[1]) : n === Number(count[1]);
  }
  return rule.startsWith("! ") ? all(doc, rule.slice(2)).length === 0 : all(doc, rule).length > 0;
}

/** Runs wherever there is a DOMParser: the learner's browser, or jsdom in the tests. */
export function runHtmlChecks(spec: HtmlSpec, html: string): HtmlRun {
  const problem = lintHtml(html);
  if (problem) return { ok: false, problem };
  const doc = new DOMParser().parseFromString(html, "text/html");
  const code = html.replace(/<!--[\s\S]*?-->/g, " ");
  const results = spec.checks.map((c) => ({ id: c.id, label: c.label, ok: c.rules.every((r) => checkRule(doc, r, code)) }));
  return {
    ok: true,
    results,
    output: results.map((r) => `[${r.ok ? "x" : " "}] ${r.id}`).join("\n"),
    passed: results.every((r) => r.ok),
  };
}

// ── Preview ─────────────────────────────────────────────────────────────────

const PREVIEW_CSS =
  ":where(body){font:16px/1.5 system-ui,sans-serif;margin:16px;color:#10201b;background:#fff}:where(img,video){max-width:100%;height:auto}:where(td,th){padding:4px 10px}:where(input,button,select,textarea){font:inherit}";

/** A grey box with the file name: pictures of practices don't exist, and the network is off. */
function placeholder(label: string, width: number, height: number) {
  const name = label.split(/[/?#]/).filter(Boolean).pop()?.slice(0, 40) ?? "";
  const text = name.replace(/[<>&"]/g, "");
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#d9e2dc"/><text x="50%" y="50%" font-family="sans-serif" font-size="${Math.max(10, Math.min(16, width / 12))}" fill="#46564f" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`,
  )}`;
}

/**
 * The learner's markup as a page for a sandboxed iframe: scripts and the network are off (sandbox + CSP), and
 * pictures are replaced with placeholders.
 */
export function htmlPreview(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const el of doc.querySelectorAll("script, base, meta[http-equiv]")) el.remove();
  for (const el of doc.querySelectorAll("img, video, input[type=image]")) {
    const size = (name: string, fallback: number) => Number(el.getAttribute(name)) || fallback;
    const label = el.getAttribute("src") ?? el.querySelector("source")?.getAttribute("src") ?? "";
    if (!label.startsWith("data:") && (label || el.tagName === "VIDEO"))
      el.setAttribute(el.tagName === "VIDEO" ? "poster" : "src", placeholder(label || "video", size("width", 240), size("height", 135)));
    el.removeAttribute("srcset");
  }
  for (const el of doc.querySelectorAll("picture > source")) el.remove();
  const head = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'"><style>${PREVIEW_CSS}</style>`;
  doc.head.insertAdjacentHTML("afterbegin", head);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}
