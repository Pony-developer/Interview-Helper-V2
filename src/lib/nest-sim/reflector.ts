/** Reflector from @nestjs/core: reads metadata that SetMetadata or a Reflector.createDecorator() decorator stored. */
import { SetMetadata } from "./decorators";
import { getMetadata } from "./reflect";

type KeyOrDecorator = unknown;

const keyOf = (k: KeyOrDecorator) => (typeof k === "function" && "KEY" in k ? (k as unknown as { KEY: unknown }).KEY : k);

let uid = 0;

export class Reflector {
  get<T = unknown>(key: KeyOrDecorator, target: object): T {
    return getMetadata<T>(keyOf(key), target) as T;
  }

  getAll<T = unknown>(key: KeyOrDecorator, targets: (object | undefined)[]): T[] {
    return targets.map((t) => (t ? this.get<T>(key, t) : undefined)) as T[];
  }

  getAllAndMerge<T = unknown>(key: KeyOrDecorator, targets: (object | undefined)[]): T {
    const values = this.getAll<unknown>(key, targets).filter((v) => v !== undefined);
    if (!values.length) return values as T;
    return values.reduce((a, b) => {
      if (Array.isArray(a)) return a.concat(b);
      if (a && b && typeof a === "object" && typeof b === "object") return { ...a, ...b };
      return [a, b];
    }) as T;
  }

  getAllAndOverride<T = unknown>(key: KeyOrDecorator, targets: (object | undefined)[]): T {
    for (const t of targets) {
      const v = t ? this.get(key, t) : undefined;
      if (v !== undefined) return v as T;
    }
    return undefined as T;
  }

  /** A typed metadata decorator: const Roles = Reflector.createDecorator<string[]>(); @Roles(["admin"]). */
  static createDecorator<T>(options: { key?: string; transform?: (value: T) => unknown } = {}) {
    const KEY = options.key ?? `nest:reflector-decorator:${++uid}`;
    const decorator = (value?: T) => SetMetadata(KEY, options.transform ? options.transform(value as T) : (value ?? {}));
    (decorator as unknown as { KEY: string }).KEY = KEY;
    return decorator as typeof decorator & { KEY: string };
  }
}
