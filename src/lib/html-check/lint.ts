/**
 * A strict look at HTML source. Browsers repair broken markup silently, so a learner would never see a
 * forgotten end tag; this finds the first mistake of the kind a validator reports.
 * Optional end tags (`</li>`, `</p>`…) are required here: guessing where a paragraph ends is not for beginners.
 */
export type HtmlProblem =
  | { code: "unclosed"; tag: string; line: number }
  | { code: "unexpected"; tag: string; line: number }
  | { code: "nesting"; tag: string; parent: string; line: number }
  | { code: "selfClosing"; tag: string; line: number }
  | { code: "duplicateId"; id: string; line: number }
  | { code: "duplicateAttribute"; name: string; line: number }
  | { code: "comment"; line: number }
  | { code: "tag"; line: number };

const words = (s: string) => new Set(s.split(" "));
const VOID = words("area base br col embed hr img input link meta source track wbr");
const RAW = words("script style textarea title");
const BLOCK = words(
  "address article aside blockquote details dialog div dl fieldset figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr main menu nav ol p pre search section table ul",
);
/** Elements that hold text and inline elements only. */
const INLINE_ONLY = words("p h1 h2 h3 h4 h5 h6 pre span strong em b i small mark code abbr cite q s sub sup time kbd label button");
const PARENTS: Record<string, string> = {
  li: "ul ol menu",
  tr: "table thead tbody tfoot",
  td: "tr",
  th: "tr",
  thead: "table",
  tbody: "table",
  tfoot: "table",
  caption: "table",
  colgroup: "table",
  col: "colgroup",
  dt: "dl div",
  dd: "dl div",
  option: "select optgroup datalist",
  optgroup: "select",
  legend: "fieldset optgroup",
  summary: "details",
  figcaption: "figure",
  source: "picture audio video",
  track: "audio video",
  head: "html",
  body: "html",
};
const CHILDREN: Record<string, string> = {
  ul: "li script template",
  ol: "li script template",
  menu: "li script template",
  dl: "dt dd div script template",
  table: "caption colgroup thead tbody tfoot tr script template",
  thead: "tr script template",
  tbody: "tr script template",
  tfoot: "tr script template",
  tr: "td th script template",
  select: "option optgroup hr button",
  html: "head body",
};
/** What can't be inside these, at any depth. */
const NEVER_INSIDE: Record<string, string> = {
  a: "a button input select textarea label details",
  button: "a button input select textarea label details iframe",
  label: "label",
  form: "form",
};

const ATTRIBUTE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const TAG = /^<(\/?)([a-z][\w-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/i;

export function lintHtml(source: string): HtmlProblem | null {
  const stack: { tag: string; line: number }[] = [];
  const ids = new Set<string>();
  const lineAt = (index: number) => source.slice(0, index).split("\n").length;

  for (let i = source.indexOf("<"); i !== -1; i = source.indexOf("<", i)) {
    const line = lineAt(i);
    const rest = source.slice(i);
    if (rest.startsWith("<!--")) {
      const end = source.indexOf("-->", i + 4);
      if (end === -1) return { code: "comment", line };
      i = end + 3;
      continue;
    }
    if (/^<!doctype/i.test(rest)) {
      i = source.indexOf(">", i) + 1 || source.length;
      continue;
    }
    if (!/^<\/?[a-z]/i.test(rest)) {
      i++; // a lone "<" is text
      continue;
    }
    const m = TAG.exec(rest);
    if (!m) return { code: "tag", line };
    i += m[0].length;
    const tag = m[2].toLowerCase();
    const inSvg = stack.some((s) => s.tag === "svg" || s.tag === "math");

    if (m[1]) {
      const top = stack.pop();
      if (!top) return { code: "unexpected", tag, line };
      if (top.tag !== tag) {
        // Either the open element was never closed, or this end tag has nothing to close.
        return stack.some((s) => s.tag === tag) ? { code: "unclosed", ...top } : { code: "unexpected", tag, line };
      }
      continue;
    }

    const names = new Set<string>();
    for (const a of m[3].matchAll(ATTRIBUTE)) {
      const name = a[1].toLowerCase();
      if (names.has(name)) return { code: "duplicateAttribute", name, line };
      names.add(name);
      if (name === "id") {
        const id = a[2] ?? a[3] ?? a[4] ?? "";
        if (ids.has(id)) return { code: "duplicateId", id, line };
        ids.add(id);
      }
    }

    if (!inSvg) {
      const parent = stack.at(-1)?.tag;
      const wrongChild = parent && CHILDREN[parent] && !words(CHILDREN[parent]).has(tag);
      // A fragment may start with <head> or <body>: the browser adds <html> around it.
      const root = !parent && (tag === "head" || tag === "body");
      const wrongParent = PARENTS[tag] && !root && parent !== "template" && !words(PARENTS[tag]).has(parent ?? "");
      const block = parent && INLINE_ONLY.has(parent) && BLOCK.has(tag);
      if (wrongChild || wrongParent || block) return { code: "nesting", tag, parent: parent ?? "body", line };
      for (const s of stack) if (NEVER_INSIDE[s.tag] && words(NEVER_INSIDE[s.tag]).has(tag)) return { code: "nesting", tag, parent: s.tag, line };
    }

    if (VOID.has(tag)) continue;
    if (m[4]) {
      if (inSvg || tag === "svg") continue;
      return { code: "selfClosing", tag, line };
    }
    if (RAW.has(tag)) {
      const end = source.slice(i).search(new RegExp(`</${tag}\\s*>`, "i"));
      if (end === -1) return { code: "unclosed", tag, line };
      i = source.indexOf(">", i + end) + 1;
      continue;
    }
    stack.push({ tag, line });
  }
  const open = stack.pop();
  return open ? { code: "unclosed", ...open } : null;
}
