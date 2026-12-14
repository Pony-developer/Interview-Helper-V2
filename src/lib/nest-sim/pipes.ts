/** Built-in pipes of @nestjs/common, with the same error messages as real Nest. */
import { exceptionFor } from "./exceptions";
import { instanceToPlain, plainToInstance, type TransformOptions } from "./transformer";
import { flattenErrors, validateSync, type ValidationError, type ValidatorOptions } from "./validator";

export type ArgumentMetadata = { type: "body" | "query" | "param" | "custom"; metatype?: unknown; data?: string };

export interface PipeTransform<T = unknown, R = unknown> {
  transform(value: T, metadata: ArgumentMetadata): R | Promise<R>;
}

type ParseOptions = { errorHttpStatusCode?: number; exceptionFactory?: (error: string) => unknown; optional?: boolean };

abstract class ParsePipe implements PipeTransform {
  constructor(protected readonly options: ParseOptions = {}) {}
  protected fail(message: string): never {
    throw this.options.exceptionFactory ? this.options.exceptionFactory(message) : exceptionFor(this.options.errorHttpStatusCode, message);
  }
  protected skip(value: unknown) {
    return this.options.optional && (value === null || value === undefined);
  }
  abstract transform(value: unknown, metadata?: ArgumentMetadata): unknown;
}

export class ParseIntPipe extends ParsePipe {
  transform(value: unknown) {
    if (this.skip(value)) return value;
    if ((typeof value === "string" || typeof value === "number") && /^-?\d+$/.test(String(value)) && Number.isFinite(Number(value)))
      return parseInt(String(value), 10);
    this.fail("Validation failed (numeric string is expected)");
  }
}

export class ParseFloatPipe extends ParsePipe {
  transform(value: unknown) {
    if (this.skip(value)) return value;
    if ((typeof value === "string" || typeof value === "number") && String(value).trim() !== "" && Number.isFinite(Number(value))) return parseFloat(String(value));
    this.fail("Validation failed (numeric string is expected)");
  }
}

export class ParseBoolPipe extends ParsePipe {
  transform(value: unknown) {
    if (this.skip(value)) return value;
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    this.fail("Validation failed (boolean string is expected)");
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class ParseUUIDPipe extends ParsePipe {
  transform(value: unknown) {
    if (this.skip(value)) return value;
    if (typeof value === "string" && UUID.test(value)) return value;
    this.fail("Validation failed (uuid is expected)");
  }
}

export class ParseEnumPipe extends ParsePipe {
  constructor(
    private readonly enumType: object,
    options: ParseOptions = {},
  ) {
    super(options);
  }
  transform(value: unknown) {
    if (this.skip(value)) return value;
    const values = Object.entries(this.enumType)
      .filter(([k]) => Number.isNaN(Number(k)))
      .map(([, v]) => v);
    if (values.includes(value)) return value;
    this.fail("Validation failed (enum string is expected)");
  }
}

export class ParseArrayPipe extends ParsePipe {
  constructor(private readonly arrayOptions: ParseOptions & { items?: unknown; separator?: string } = {}) {
    super(arrayOptions);
  }
  transform(value: unknown) {
    if (this.skip(value)) return value;
    let list: unknown = value;
    if (typeof value === "string") list = value.split(this.arrayOptions.separator ?? ",").map((s) => s.trim());
    if (!Array.isArray(list)) this.fail("Validation failed (parsable array expected)");
    const items = this.arrayOptions.items;
    if (items === Number) {
      const numbers = (list as unknown[]).map(Number);
      if (numbers.some((n) => Number.isNaN(n))) this.fail("Validation failed (parsable array expected)");
      return numbers;
    }
    if (items === Boolean) return (list as unknown[]).map((v) => v === true || v === "true");
    return list;
  }
}

export class DefaultValuePipe implements PipeTransform {
  constructor(private readonly defaultValue: unknown) {}
  transform(value: unknown) {
    if (value === null || value === undefined || (typeof value === "number" && Number.isNaN(value))) return this.defaultValue;
    return value;
  }
}

export type ValidationPipeOptions = ValidatorOptions & {
  transform?: boolean;
  transformOptions?: TransformOptions;
  disableErrorMessages?: boolean;
  errorHttpStatusCode?: number;
  exceptionFactory?: (errors: ValidationError[]) => unknown;
  validateCustomDecorators?: boolean;
  expectedType?: unknown;
};

const PRIMITIVES: unknown[] = [String, Boolean, Number, Array, Object];

export class ValidationPipe implements PipeTransform {
  private readonly validatorOptions: ValidatorOptions;

  constructor(private readonly options: ValidationPipeOptions = {}) {
    const { whitelist, forbidNonWhitelisted, skipMissingProperties, stopAtFirstError } = options;
    this.validatorOptions = Object.fromEntries(
      Object.entries({ whitelist, forbidNonWhitelisted, skipMissingProperties, stopAtFirstError }).filter(([, v]) => v !== undefined),
    );
  }

  createExceptionFactory() {
    return (errors: ValidationError[]) => {
      if (this.options.disableErrorMessages) return exceptionFor(this.options.errorHttpStatusCode, undefined);
      return exceptionFor(this.options.errorHttpStatusCode, flattenErrors(errors));
    };
  }

  async transform(value: unknown, metadata: ArgumentMetadata) {
    const metatype = this.options.expectedType ?? metadata.metatype;
    if (metadata.type === "custom" && !this.options.validateCustomDecorators) return value;
    if (typeof metatype !== "function" || PRIMITIVES.includes(metatype)) {
      return this.options.transform ? this.transformPrimitive(value, metadata, metatype) : value;
    }
    const entity = plainToInstance(metatype as new () => object, value ?? {}, this.options.transformOptions) as object;
    const errors = validateSync(entity, this.validatorOptions);
    if (errors.length) {
      const factory = this.options.exceptionFactory ?? this.createExceptionFactory();
      throw factory(errors);
    }
    if (this.options.transform) return entity;
    return Object.keys(this.validatorOptions).length ? instanceToPlain(entity) : value;
  }

  private transformPrimitive(value: unknown, metadata: ArgumentMetadata, metatype: unknown) {
    if (metadata.type !== "param" && metadata.type !== "query") return value;
    if (metatype === Boolean) return value === undefined ? undefined : value === true || value === "true";
    if (metatype === Number) return value === undefined ? undefined : +(value as string);
    if (metatype === String && value !== undefined) return String(value);
    return value;
  }
}

