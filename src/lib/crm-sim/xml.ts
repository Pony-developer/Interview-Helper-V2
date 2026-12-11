/** A tiny XML reader, enough for FetchXML: the same in the browser's worker and in Node. */
import { fail } from "./org";

export type XmlNode = { name: string; attrs: Record<string, string>; children: XmlNode[]; text: string };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s: string) => s.replace(/&(\w+);/g, (m, name: string) => ENTITIES[name] ?? m);

/** Parses one element. Both single and double quotes are fine, as in real XML. */
export function parseXml(source: string): XmlNode {
  const bad = (message: string, at: number): never => fail(`Invalid XML, line ${source.slice(0, at).split("\n").length}: ${message}`, 400, "0x80040201");
  const root: XmlNode = { name: "", attrs: {}, children: [], text: "" };
  const open: XmlNode[] = [root];
  let i = 0;
  while (i < source.length) {
    const top = open[open.length - 1];
    if (source[i] !== "<") {
      const end = source.indexOf("<", i);
      const text = source.slice(i, end === -1 ? source.length : end);
      if (open.length === 1 && text.trim()) bad(`unexpected text "${text.trim().slice(0, 30)}"`, i);
      top.text += decode(text);
      i = end === -1 ? source.length : end;
      continue;
    }
    if (source.startsWith("<!--", i)) {
      const end = source.indexOf("-->", i);
      if (end === -1) bad("a comment is never closed", i);
      i = end + 3;
      continue;
    }
    if (source.startsWith("<?", i)) {
      const end = source.indexOf("?>", i);
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    const closing = /^<\/([\w-]+)\s*>/.exec(source.slice(i));
    if (closing) {
      if (open.length === 1 || top.name !== closing[1]) bad(`</${closing[1]}> doesn't match ${open.length > 1 ? `<${top.name}>` : "any open tag"}`, i);
      open.pop();
      i += closing[0].length;
      continue;
    }
    const tag = /^<([A-Za-z][\w-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/.exec(source.slice(i));
    if (!tag) return bad(`can't read the tag ${JSON.stringify(source.slice(i, i + 40).split("\n")[0])} (check the quotes and the closing bracket)`, i);
    const node: XmlNode = { name: tag[1], attrs: {}, children: [], text: "" };
    for (const a of tag[2].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      if (a[1] in node.attrs) bad(`the attribute "${a[1]}" is written twice in <${tag[1]}>`, i);
      node.attrs[a[1]] = decode(a[2] ?? a[3] ?? "");
    }
    top.children.push(node);
    if (!tag[3]) open.push(node);
    i += tag[0].length;
  }
  if (open.length > 1) bad(`<${open[open.length - 1].name}> is never closed`, source.length);
  if (root.children.length !== 1) bad(root.children.length ? "there must be one root element" : "the query is empty", 0);
  return root.children[0];
}
