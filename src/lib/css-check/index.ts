/**
 * Checks for "css" practices: the learner writes a stylesheet for a given piece of HTML, and a list of rules
 * says how the page must look. The page is rendered in a hidden, script-free iframe, so the browser itself
 * does the judging (computed styles and element positions), and any CSS that gives the right result passes.
 *
 * The HTML and the checklist live in the slide's `setup` as JSON (CssSpec), so learners see what is checked;
 * the "output" that the server grades is one line per check ("[x] id" or "[ ] id").
 *
 * A check is met when all of its rules are. Rules are strings:
 *   .card { padding-top: 24px; color: teal }    computed style of every match; `color: teal` is compared as the
 *                                               browser computes it. Values may start with >=, <=, >, <, ! (not)
 *                                               or ~ (regular expression)
 *   .btn:hover { color: red }                   :hover, :focus, :focus-visible, :focus-within and :active are simulated
 *   width(.a) = 300                             geometry: width height left right top bottom cx cy sw sh cw ch (first
 *   left(.b) - right(.a) >= 16                  match), cols rows count (all matches), num(sel, prop), vw, vh;
 *                                               joined with + - * and compared with = != > < >= <=
 *   css /grid-template-areas/    css !/float/   a search in the source without comments
 * A rule may start with `@600` (viewport width; 800 by default), `@dark`, `@reduce` (reduced motion) or `@print`.
 */
import type { Localized } from "@content/course-modules/types";

export type CssCheck = { id: string; label: Localized; rules: string[] };
export type CssSpec = { html: string; checks: CssCheck[] };
export type CssRun =
  | { ok: true; results: { id: string; label: Localized; ok: boolean }[]; output: string; passed: boolean }
  /** The stylesheet is broken in a way that browsers would silently skip. */
  | { ok: false; error: "braces" | "comment" };

const DEFAULT_WIDTH = 800;
const HEIGHT = 900;

/** Reads the HTML and the checklist from a slide's `setup`; null when they aren't valid. */
export function parseCssSpec(setup: string): CssSpec | null {
  try {
    const s = JSON.parse(setup) as CssSpec;
    if (typeof s.html !== "string" || !Array.isArray(s.checks) || s.checks.length === 0) return null;
    for (const c of s.checks)
      if (typeof c.id !== "string" || !c.label?.en || !c.label.uk || !Array.isArray(c.rules) || c.rules.length === 0) return null;
    return s;
  } catch {
    return null;
  }
}

/** What a fully correct stylesheet prints: the `expectedOutput` of a CSS practice. */
export const passingCssOutput = (checks: Pick<CssCheck, "id">[]) => checks.map((c) => `[x] ${c.id}`).join("\n");

/**
 * The practice page. The style element is empty: the CSS is set through the DOM, so it can't break out of it.
 * Scripts are off (sandbox + CSP) and so is the network: images can only be data: URLs.
 */
export const cssPage = (html: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:"><style id="css-practice"></style></head><body>${html}</body></html>`;

export function setPageCss(frame: HTMLIFrameElement | null, css: string) {
  const style = frame?.contentDocument?.getElementById("css-practice");
  if (style) style.textContent = css;
}

// ── Source ──────────────────────────────────────────────────────────────────

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, " ");

function sourceError(css: string): "braces" | "comment" | null {
  const code = stripComments(css);
  if (code.includes("/*")) return "comment";
  const bare = code.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
  let depth = 0;
  for (const ch of bare) {
    if (ch === "{") depth++;
    if (ch === "}" && --depth < 0) return "braces";
  }
  return depth === 0 ? null : "braces";
}

type Env = { width: number; dark: boolean; reduce: boolean; print: boolean };
const STATE = /:(hover|focus-visible|focus-within|focus|active)(?![\w-])/;
const ALL_STATES = new RegExp(STATE.source, "g");
const stateAttr = (state: string) => `data-css-${state}`;
const ALWAYS = "(min-width: 0px)";
const NEVER = "(max-width: 0px)";

/** The learner's CSS with states and user preferences replaced by things the checker controls. */
function simulate(css: string, env: Env) {
  const when = (on: boolean) => (on ? ALWAYS : NEVER);
  const out = stripComments(css)
    .replace(ALL_STATES, (_, s: string) => `[${stateAttr(s)}]`)
    .replace(/\(\s*prefers-color-scheme\s*:\s*dark\s*\)/gi, when(env.dark))
    .replace(/\(\s*prefers-color-scheme\s*:\s*light\s*\)/gi, when(!env.dark))
    .replace(/\(\s*prefers-reduced-motion\s*(?::\s*reduce\s*)?\)/gi, when(env.reduce))
    .replace(/\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/gi, when(!env.reduce))
    .replace(/\(\s*(?:any-)?hover\s*(?::\s*hover\s*)?\)/gi, ALWAYS);
  return env.print ? out.replace(/@media\s+print\b/gi, "@media all").replace(/@media\s+screen\b/gi, "@media not all") : out;
}

// ── Rules ───────────────────────────────────────────────────────────────────

function parseRule(rule: string): { env: Env; body: string } {
  const env: Env = { width: DEFAULT_WIDTH, dark: false, reduce: false, print: false };
  let body = rule.trim();
  for (let m = /^@(\d+|dark|reduce|print)\s+/.exec(body); m; m = /^@(\d+|dark|reduce|print)\s+/.exec(body)) {
    if (m[1] === "dark" || m[1] === "reduce" || m[1] === "print") env[m[1]] = true;
    else env.width = Number(m[1]);
    body = body.slice(m[0].length);
  }
  return { env, body };
}

/** The elements that match `sel`, with the state it mentions switched on, e.g. `.card:hover .title`. */
function select(doc: Document, sel: string) {
  const pseudo = /::[\w-]+(?:\([^)]*\))?$/.exec(sel)?.[0] ?? null;
  const base = pseudo ? sel.slice(0, -pseudo.length) || "*" : sel;
  const m = STATE.exec(base);
  const changed: [Element, string][] = [];
  if (m) {
    const set = (el: Element, state: string) => {
      if (el.hasAttribute(stateAttr(state))) return;
      el.setAttribute(stateAttr(state), "");
      changed.push([el, stateAttr(state)]);
    };
    for (const el of doc.querySelectorAll(base.slice(0, m.index) || "*")) {
      set(el, m[1]);
      if (m[1] === "focus-visible") set(el, "focus");
      // Hover and focus also reach the ancestors, as in a real page.
      for (let up = el.parentElement; up; up = up.parentElement) set(up, m[1] === "hover" || m[1] === "active" ? m[1] : "focus-within");
    }
  }
  return {
    elements: [...doc.querySelectorAll(base.replace(ALL_STATES, (_, s: string) => `[${stateAttr(s)}]`))],
    pseudo,
    restore: () => changed.forEach(([el, attr]) => el.removeAttribute(attr)),
  };
}

const PX = /^-?\d*\.?\d+(?:e-?\d+)?(?:px)?$/i;

function compare(actual: string, expected: string, op: string) {
  const a = parseFloat(actual);
  const b = parseFloat(expected);
  if (op === ">=") return a >= b;
  if (op === "<=") return a <= b;
  if (op === ">") return a > b;
  if (op === "<") return a < b;
  return PX.test(actual) && PX.test(expected) ? Math.abs(a - b) <= 0.6 : actual === expected;
}

function checkStyle(win: Window, selector: string, declarations: string): boolean {
  const doc = win.document;
  const { elements, pseudo, restore } = select(doc, selector);
  try {
    if (elements.length === 0) return false;
    return declarations
      .split(";")
      .filter((d) => d.trim())
      .every((d) => {
        const at = d.indexOf(":");
        const prop = d.slice(0, at).trim();
        const [, op, want] = /^(>=|<=|>|<|!|~)?\s*(.*)$/.exec(d.slice(at + 1).trim())!;
        const probe = doc.createElement("div");
        probe.style.cssText = "all: initial";
        if (!prop.startsWith("--") && op !== "~") probe.style.setProperty(prop, want, "important");
        return elements.every((el) => {
          const style = win.getComputedStyle(el, pseudo);
          const actual = style.getPropertyValue(prop).trim();
          if (op === "~") return new RegExp(want, "i").test(actual);
          // Unitless line heights are compared as a ratio of the element's own font size.
          if (prop === "line-height" && /^[\d.]+$/.test(want)) {
            const ratio = parseFloat(actual) / parseFloat(style.fontSize);
            return op && op !== "!" ? compare(String(ratio), want, op) : Math.abs(ratio - Number(want)) < 0.03 !== (op === "!");
          }
          let same = compare(actual, want, op ?? "=");
          if (!same && (!op || op === "!") && !prop.startsWith("--")) {
            doc.body.append(probe);
            same = compare(actual, win.getComputedStyle(probe).getPropertyValue(prop).trim(), "=");
            probe.remove();
          }
          return op === "!" ? !same : same;
        });
      });
  } finally {
    restore();
  }
}

const distinct = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.filter((v, i) => i === 0 || v - sorted[i - 1] > 2).length;
};

function measure(win: Window, fn: string, arg: string): number {
  if (fn === "vw") return win.document.documentElement.clientWidth;
  if (fn === "vh") return win.innerHeight;
  const comma = arg.lastIndexOf(",");
  const [sel, prop] = fn === "num" ? [arg.slice(0, comma), arg.slice(comma + 1).trim()] : [arg, ""];
  const { elements, pseudo, restore } = select(win.document, sel.trim());
  try {
    if (fn === "count") return elements.length;
    if (elements.length === 0) return NaN;
    if (fn === "num") return parseFloat(win.getComputedStyle(elements[0], pseudo).getPropertyValue(prop));
    const rect = elements[0].getBoundingClientRect();
    switch (fn) {
      case "cols":
        return distinct(elements.map((e) => e.getBoundingClientRect().left));
      case "rows":
        return distinct(elements.map((e) => e.getBoundingClientRect().top));
      case "cx":
        return (rect.left + rect.right) / 2;
      case "cy":
        return (rect.top + rect.bottom) / 2;
      case "sw":
        return elements[0].scrollWidth;
      case "sh":
        return elements[0].scrollHeight;
      case "cw":
        return elements[0].clientWidth;
      case "ch":
        return elements[0].clientHeight;
      case "width":
      case "height":
      case "left":
      case "right":
      case "top":
      case "bottom":
        return rect[fn];
      default:
        throw new Error(`unknown function ${fn}`);
    }
  } finally {
    restore();
  }
}

type Token = { op: string } | { value: number };

function tokenize(win: Window, text: string): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < text.length; ) {
    const rest = text.slice(i);
    const space = /^\s+/.exec(rest);
    const op = /^(?:>=|<=|!=|[=<>+*-])/.exec(rest);
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    const name = /^[a-z]+/.exec(rest);
    if (space) i += space[0].length;
    else if (op) {
      out.push({ op: op[0] });
      i += op[0].length;
    } else if (number) {
      out.push({ value: Number(number[0]) });
      i += number[0].length;
    } else if (name) {
      let end = i + name[0].length;
      let arg = "";
      if (text[end] === "(") {
        const from = end;
        let depth = 0;
        do {
          if (text[end] === "(") depth++;
          if (text[end] === ")") depth--;
          end++;
        } while (depth > 0 && end < text.length);
        arg = text.slice(from + 1, end - 1);
      }
      out.push({ value: measure(win, name[0], arg) });
      i = end;
    } else throw new Error(`can't read "${rest}"`);
  }
  return out;
}

function sum(tokens: Token[]): number {
  let total = 0;
  let sign = 1;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if ("op" in t) {
      sign = t.op === "-" ? -1 : 1;
      continue;
    }
    let value = t.value;
    for (let next = tokens[i + 1]; next && "op" in next && next.op === "*"; next = tokens[i + 1]) {
      value *= (tokens[i + 2] as { value: number }).value;
      i += 2;
    }
    total += sign * value;
    sign = 1;
  }
  return total;
}

function checkExpression(win: Window, text: string): boolean {
  const tokens = tokenize(win, text);
  const at = tokens.findIndex((t) => "op" in t && /[=<>]/.test(t.op));
  if (at === -1) throw new Error(`no comparison in "${text}"`);
  const a = sum(tokens.slice(0, at));
  const b = sum(tokens.slice(at + 1));
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  switch ((tokens[at] as { op: string }).op) {
    case "=":
      return Math.abs(a - b) <= 1.5;
    case "!=":
      return Math.abs(a - b) > 1.5;
    case ">":
      return a > b;
    case "<":
      return a < b;
    case ">=":
      return a >= b - 0.5;
    default:
      return a <= b + 0.5;
  }
}

function checkRule(win: Window, body: string, css: string): boolean {
  const source = /^css\s+(!)?\/(.*)\/$/.exec(body);
  if (source) return new RegExp(source[2], "im").test(stripComments(css)) !== Boolean(source[1]);

  const style = /^([^{]*?)\s*\{(.*)\}$/.exec(body);
  // Animations and transitions would be caught half-way, so they only run when the rule is about them.
  const freeze = win.document.createElement("style");
  const about = (name: string) => style !== null && new RegExp(`(^|;)\\s*${name}`).test(style[2]);
  if (!about("transition")) freeze.textContent += "*,::before,::after{transition:none!important}";
  if (!about("animation")) freeze.textContent += "*,::before,::after{animation:none!important}";
  win.document.head.append(freeze);
  try {
    return style ? checkStyle(win, style[1], style[2]) : checkExpression(win, body);
  } finally {
    freeze.remove();
  }
}

// ── Running a checklist ─────────────────────────────────────────────────────

function openPage(html: string, width: number): Promise<HTMLIFrameElement> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-same-origin");
    frame.setAttribute("aria-hidden", "true");
    frame.setAttribute("scrolling", "no");
    frame.tabIndex = -1;
    frame.style.cssText = `position:fixed;left:-20000px;top:0;width:${width}px;max-width:none;height:${HEIGHT}px;border:0`;
    frame.addEventListener(
      "load",
      () => {
        // Lays the frame out, so that viewport units and media queries know its size.
        void frame.offsetWidth;
        void frame.contentDocument?.documentElement.offsetWidth;
        resolve(frame);
      },
      { once: true },
    );
    frame.srcdoc = cssPage(html);
    document.body.append(frame);
  });
}

/** Runs in a browser only: renders the page once per viewport and preference that the rules ask for. */
export async function runCssChecks(spec: CssSpec, css: string): Promise<CssRun> {
  const error = sourceError(css);
  if (error) return { ok: false, error };

  const pages = new Map<string, HTMLIFrameElement>();
  try {
    const results = [];
    for (const check of spec.checks) {
      let ok = true;
      for (const rule of check.rules) {
        const { env, body } = parseRule(rule);
        const key = JSON.stringify(env);
        let page = pages.get(key);
        if (!page) {
          page = await openPage(spec.html, env.width);
          setPageCss(page, simulate(css, env));
          pages.set(key, page);
        }
        if (!checkRule(page.contentWindow!, body, css)) {
          ok = false;
          break;
        }
      }
      results.push({ id: check.id, label: check.label, ok });
    }
    return {
      ok: true,
      results,
      output: results.map((r) => `[${r.ok ? "x" : " "}] ${r.id}`).join("\n"),
      passed: results.every((r) => r.ok),
    };
  } finally {
    for (const page of pages.values()) page.remove();
  }
}
