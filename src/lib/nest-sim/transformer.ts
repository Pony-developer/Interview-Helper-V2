/**
 * The part of class-transformer that Nest uses: plainToInstance for ValidationPipe({ transform: true }),
 * instanceToPlain with @Exclude/@Expose for ClassSerializerInterceptor, @Type for nested DTOs and @Transform.
 */
import { getMetadata } from "./reflect";

/* eslint-disable @typescript-eslint/no-unsafe-function-type */
type Ctor = new (...args: unknown[]) => object;
type DirectionOptions = { toClassOnly?: boolean; toPlainOnly?: boolean };
type PropMeta = {
  type?: () => Function;
  exclude?: DirectionOptions;
  expose?: DirectionOptions & { name?: string };
  transforms: { fn: (p: { value: unknown; key: string; obj: Record<string, unknown>; type: number }) => unknown; options: DirectionOptions }[];
};

const props = new Map<Function, Map<string, PropMeta>>();
const excludedClasses = new Set<Function>();

function chain(cls: Function) {
  const out: Function[] = [];
  for (let c: Function | null = cls; c && c !== Function.prototype && c !== Object; c = Object.getPrototypeOf(c)) out.unshift(c);
  return out;
}

function metaOf(cls: Function): Map<string, PropMeta> {
  const merged = new Map<string, PropMeta>();
  for (const c of chain(cls)) for (const [k, v] of props.get(c) ?? []) merged.set(k, v);
  return merged;
}

function prop(target: object, key: string | symbol): PropMeta {
  const cls = (target as { constructor: Function }).constructor;
  let map = props.get(cls);
  if (!map) props.set(cls, (map = new Map()));
  let m = map.get(String(key));
  if (!m) map.set(String(key), (m = { transforms: [] }));
  return m;
}

export function copyTransformMeta(from: Function, to: Function, keep: (key: string) => boolean) {
  const map = new Map<string, PropMeta>();
  for (const [k, v] of metaOf(from)) if (keep(k)) map.set(k, v);
  props.set(to, map);
}

export const getTypeFn = (cls: Function, key: string) => metaOf(cls).get(key)?.type;

export const Type = (fn: () => Function) => (target: object, key: string | symbol) => {
  prop(target, key).type = fn;
};

export function Exclude(options: DirectionOptions = {}) {
  return (target: object, key?: string | symbol) => {
    if (key === undefined) excludedClasses.add(target as Function);
    else prop(target, key).exclude = options;
  };
}

export function Expose(options: DirectionOptions & { name?: string } = {}) {
  return (target: object, key?: string | symbol) => {
    if (key !== undefined) prop(target, key).expose = options;
  };
}

export function Transform(fn: PropMeta["transforms"][number]["fn"], options: DirectionOptions = {}) {
  return (target: object, key: string | symbol) => {
    prop(target, key).transforms.push({ fn, options });
  };
}

export type TransformOptions = { enableImplicitConversion?: boolean; excludeExtraneousValues?: boolean; exposeDefaultValues?: boolean };

function convertImplicit(value: unknown, type: unknown) {
  if (value === null || value === undefined) return value;
  if (type === Number) return Number(value);
  if (type === String) return String(value);
  if (type === Boolean) return Boolean(value);
  if (type === Date) return new Date(value as string);
  return value;
}

export function plainToInstance<T>(cls: new (...args: never[]) => T, plain: unknown, options: TransformOptions = {}): T {
  if (Array.isArray(plain)) return plain.map((p) => plainToInstance(cls, p, options)) as T;
  if (plain === null || typeof plain !== "object") return plain as T;
  const instance = new (cls as unknown as Ctor)() as Record<string, unknown>;
  const meta = metaOf(cls);
  const source = plain as Record<string, unknown>;
  const keys = options.excludeExtraneousValues ? [...meta.entries()].filter(([, m]) => m.expose && !m.expose.toPlainOnly).map(([k]) => k) : Object.keys(source);
  for (const key of keys) {
    const m = meta.get(key);
    if (m?.exclude && !m.exclude.toPlainOnly) continue;
    let value = source[key];
    const nested = m?.type?.();
    if (nested && value !== null && typeof value === "object") value = plainToInstance(nested as Ctor, value, options);
    else if (options.enableImplicitConversion) value = convertImplicit(value, getMetadata("design:type", (cls as Function).prototype, key));
    for (const t of m?.transforms ?? []) if (!t.options.toPlainOnly) value = t.fn({ value, key, obj: source, type: 0 });
    if (value !== undefined || key in source) instance[key] = value;
  }
  return instance as T;
}

export const plainToClass = plainToInstance;

export function instanceToPlain(object: unknown, options: { excludePrefixes?: string[] } = {}): unknown {
  if (Array.isArray(object)) return object.map((o) => instanceToPlain(o, options));
  if (object === null || typeof object !== "object" || object instanceof Date) return object;
  const cls = (object as object).constructor;
  const meta = cls ? metaOf(cls) : new Map<string, PropMeta>();
  const exposeOnly = cls ? chain(cls).some((c) => excludedClasses.has(c)) : false;
  const source = object as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  const keys = new Set([...Object.keys(source), ...[...meta.entries()].filter(([, m]) => m.expose).map(([k]) => k)]);
  for (const key of keys) {
    const m = meta.get(key);
    if (m?.exclude && !m.exclude.toClassOnly) continue;
    if (exposeOnly && !m?.expose) continue;
    if (options.excludePrefixes?.some((p) => key.startsWith(p))) continue;
    let value = instanceToPlain(source[key], options);
    for (const t of m?.transforms ?? []) if (!t.options.toClassOnly) value = t.fn({ value, key, obj: source, type: 1 });
    out[m?.expose?.name ?? key] = value;
  }
  return out;
}

export const classToPlain = instanceToPlain;
