/**
 * A small stand-in for the `reflect-metadata` package. TypeScript's decorator helpers (`__metadata`) call
 * `Reflect.metadata`, and the simulator reads what they stored: `design:paramtypes` for constructor injection
 * and pipes, `design:type` for class-transformer. Lookups walk the prototype chain, like the real package,
 * so a subclass sees its parent's metadata.
 */
type Prop = string | symbol | undefined;

const store = new WeakMap<object, Map<Prop, Map<unknown, unknown>>>();

function bucket(target: object, prop: Prop, create: boolean) {
  let byProp = store.get(target);
  if (!byProp) {
    if (!create) return undefined;
    byProp = new Map();
    store.set(target, byProp);
  }
  let map = byProp.get(prop);
  if (!map) {
    if (!create) return undefined;
    map = new Map();
    byProp.set(prop, map);
  }
  return map;
}

export function defineMetadata(key: unknown, value: unknown, target: object, prop?: string | symbol) {
  bucket(target, prop, true)!.set(key, value);
}

export function getOwnMetadata<T = unknown>(key: unknown, target: object, prop?: string | symbol): T | undefined {
  return bucket(target, prop, false)?.get(key) as T | undefined;
}

export function getMetadata<T = unknown>(key: unknown, target: object | undefined | null, prop?: string | symbol): T | undefined {
  for (let t: object | null | undefined = target; t; t = Object.getPrototypeOf(t)) {
    const map = bucket(t, prop, false);
    if (map?.has(key)) return map.get(key) as T;
  }
  return undefined;
}

/** Puts the metadata API on the global `Reflect`, where TypeScript's emitted helpers look for it. */
export function installReflectMetadata() {
  const R = Reflect as unknown as Record<string, unknown>;
  R.metadata = (key: unknown, value: unknown) => (target: object, prop?: string | symbol) => defineMetadata(key, value, target, prop);
  R.defineMetadata = defineMetadata;
  R.getMetadata = getMetadata;
  R.getOwnMetadata = getOwnMetadata;
  R.hasMetadata = (key: unknown, target: object, prop?: string | symbol) => getMetadata(key, target, prop) !== undefined;
}
