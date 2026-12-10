/**
 * Formats values the way `console.log` does in Node, so practice output looks familiar and is the same
 * in every browser. Errors print as "Name: message" without a stack, which would differ between engines.
 */
const MAX_DEPTH = 4;
const MAX_ITEMS = 100;
const LINE = 72;

function quote(s: string) {
  const q = !s.includes("'") ? "'" : !s.includes('"') ? '"' : !s.includes("`") ? "`" : "'";
  const body = s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
  return q + (q === "'" ? body.replace(/'/g, "\\'") : body) + q;
}

const IDENT = /^[A-Za-z_$][\w$]*$/;
const keyText = (k: PropertyKey) => (typeof k === "symbol" ? `[${String(k)}]` : IDENT.test(String(k)) ? String(k) : quote(String(k)));

function constructorName(o: object): string | null {
  for (let p: object | null = o; p; p = Object.getPrototypeOf(p)) {
    const d = Object.getOwnPropertyDescriptor(p, "constructor");
    if (d && typeof d.value === "function" && d.value.name) return d.value.name;
  }
  return null;
}

function functionText(f: (...args: unknown[]) => unknown) {
  const src = Function.prototype.toString.call(f);
  if (/^class\b/.test(src)) {
    const base = Object.getPrototypeOf(f);
    const ext = typeof base === "function" && base.name ? ` extends ${base.name}` : "";
    return `[class ${f.name || "(anonymous)"}${ext}]`;
  }
  const kind = constructorName(Object.getPrototypeOf(f)) ?? "Function";
  return f.name ? `[${kind}: ${f.name}]` : `[${kind} (anonymous)]`;
}

/** `Name: message`; nested errors get brackets, as in Node. */
export function errorText(e: Error) {
  const name = String(e.name || "Error");
  return e.message ? `${name}: ${e.message}` : name;
}

function wrap(prefix: string, open: string, close: string, parts: string[], depth: number) {
  const head = prefix ? `${prefix} ` : "";
  if (parts.length === 0) return `${head}${open}${close}`;
  const oneLine = `${head}${open} ${parts.join(", ")} ${close}`;
  if (oneLine.length <= LINE && !oneLine.includes("\n")) return oneLine;
  const pad = "  ".repeat(depth + 1);
  return `${head}${open}\n${parts.map((p) => pad + p).join(",\n")}\n${"  ".repeat(depth)}${close}`;
}

export function inspect(value: unknown, depth = 0, seen: object[] = []): string {
  switch (typeof value) {
    case "string":
      return quote(value);
    case "number":
      return Object.is(value, -0) ? "-0" : String(value);
    case "bigint":
      return `${value}n`;
    case "symbol":
      return String(value);
    case "function": {
      const text = functionText(value as (...args: unknown[]) => unknown);
      const keys = Object.keys(value);
      if (!keys.length || text.startsWith("[class") || depth > MAX_DEPTH || seen.includes(value)) return text;
      return wrap(text, "{", "}", props(value, keys, depth, [...seen, value]), depth);
    }
    case "object":
      break;
    default:
      return String(value);
  }
  if (value === null) return "null";
  const o = value as object;
  if (seen.includes(o)) return "[Circular]";
  if (o instanceof Error) {
    const extra = Object.keys(o).filter((k) => k !== "name" && k !== "message");
    const parts = props(o, extra, depth, [...seen, o]);
    if (Object.hasOwn(o, "cause")) parts.push(`[cause]: ${inspect(o.cause, depth + 1, [...seen, o])}`);
    const text = depth === 0 ? errorText(o) : `[${errorText(o)}]`;
    return parts.length ? wrap(text, "{", "}", parts, depth) : text;
  }
  if (o instanceof Date) return Number.isNaN(o.getTime()) ? "Invalid Date" : o.toISOString();
  if (o instanceof RegExp) return String(o);
  if (o instanceof Promise) return "Promise {}";
  if (o instanceof WeakMap || o instanceof WeakSet) return `${o instanceof WeakMap ? "WeakMap" : "WeakSet"} { <items unknown> }`;
  if (o instanceof Number || o instanceof String || o instanceof Boolean)
    return `[${constructorName(o)}: ${inspect(o.valueOf())}]`;

  const proto = Object.getPrototypeOf(o);
  const name = proto === null ? null : constructorName(o);
  const tag = (o as { [Symbol.toStringTag]?: unknown })[Symbol.toStringTag];
  const deeper = [...seen, o];
  if (depth > MAX_DEPTH) return Array.isArray(o) ? "[Array]" : `[${name ?? "Object"}]`;

  if (Array.isArray(o)) {
    const parts: string[] = [];
    for (let i = 0; i < o.length; i++) {
      if (parts.length >= MAX_ITEMS) {
        parts.push(`... ${o.length - i} more items`);
        break;
      }
      if (i in o) {
        parts.push(inspect(o[i], depth + 1, deeper));
        continue;
      }
      let n = 1;
      while (i + n < o.length && !(i + n in o)) n++;
      parts.push(`<${n} empty item${n > 1 ? "s" : ""}>`);
      i += n - 1;
    }
    parts.push(...props(o, Object.keys(o).filter((k) => !/^\d+$/.test(k)), depth, deeper));
    return wrap(name === "Array" ? "" : `${name}(${o.length})`, "[", "]", parts, depth);
  }
  if (ArrayBuffer.isView(o) && !(o instanceof DataView)) {
    const list = Array.from(o as unknown as Iterable<unknown>, (x) => inspect(x));
    return wrap(`${name}(${list.length})`, "[", "]", list, depth);
  }
  if (o instanceof Map) {
    const parts = [...o].map(([k, v]) => `${inspect(k, depth + 1, deeper)} => ${inspect(v, depth + 1, deeper)}`);
    return wrap(`${name}(${o.size})`, "{", "}", parts, depth);
  }
  if (o instanceof Set) return wrap(`${name}(${o.size})`, "{", "}", [...o].map((v) => inspect(v, depth + 1, deeper)), depth);

  let prefix = proto === null ? "[Object: null prototype]" : name === "Object" || name === null ? "" : name;
  if (typeof tag === "string" && tag && tag !== name) prefix = `${prefix || "Object"} [${tag}]`;
  return wrap(prefix, "{", "}", props(o, Reflect.ownKeys(o), depth, deeper), depth);
}

function props(o: object, keys: PropertyKey[], depth: number, seen: object[]) {
  const parts: string[] = [];
  for (const k of keys) {
    const d = Object.getOwnPropertyDescriptor(o, k);
    if (!d?.enumerable) continue;
    const text = d.get && d.set ? "[Getter/Setter]" : d.get ? "[Getter]" : d.set ? "[Setter]" : inspect(d.value, depth + 1, seen);
    parts.push(`${keyText(k)}: ${text}`);
  }
  return parts;
}

/** One line of `console.log(...args)`, with the common %s %d %i %f %o %O %j placeholders. */
export function formatLog(args: unknown[]): string {
  const show = (v: unknown) => (typeof v === "string" ? v : inspect(v));
  if (typeof args[0] !== "string" || args.length < 2 || !/%[sdifoOj%]/.test(args[0])) return args.map(show).join(" ");
  const rest = args.slice(1);
  const first = args[0].replace(/%([sdifoOj%])/g, (m, kind: string) => {
    if (kind === "%") return "%";
    if (!rest.length) return m;
    const v = rest.shift();
    if (kind === "s") return show(v);
    if (kind === "d" || kind === "f") return String(Number(v));
    if (kind === "i") return String(Math.trunc(Number(v)));
    if (kind === "j") return String(JSON.stringify(v));
    return inspect(v);
  });
  return [first, ...rest.map(show)].join(" ");
}
