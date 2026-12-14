/**
 * The part of class-validator that DTOs use, with its real error messages ("name must be a string").
 * Rules are stored per class in decorator order; a subclass inherits its parent's rules.
 */
export type ValidationOptions = { message?: string | ((args: { property: string; value: unknown; constraints: unknown[] }) => string); each?: boolean };

type Rule = {
  property: string;
  name: string;
  constraints: unknown[];
  check?: (value: unknown, object: Record<string, unknown>) => boolean;
  message: string;
  options?: ValidationOptions;
  /** IsOptional, ValidateNested, Allow and ValidateIf change how the property is checked instead of checking it. */
  special?: "optional" | "nested" | "allow" | "if";
  condition?: (object: Record<string, unknown>, value: unknown) => boolean;
};

const rules = new Map<Function, Rule[]>(); // eslint-disable-line @typescript-eslint/no-unsafe-function-type

/** Rules of a class and its parents, parents first. */
export function rulesOf(cls: Function): Rule[] { // eslint-disable-line @typescript-eslint/no-unsafe-function-type
  const chain: Function[] = []; // eslint-disable-line @typescript-eslint/no-unsafe-function-type
  for (let c: Function | null = cls; c && c !== Function.prototype; c = Object.getPrototypeOf(c)) chain.unshift(c); // eslint-disable-line @typescript-eslint/no-unsafe-function-type
  return chain.flatMap((c) => rules.get(c) ?? []);
}

/** For the mapped types: copies the rules of the kept properties, and makes them optional for PartialType. */
export function copyRules(from: Function, to: Function, keep: (property: string) => boolean, optional: boolean) { // eslint-disable-line @typescript-eslint/no-unsafe-function-type
  const copied = rulesOf(from).filter((r) => keep(r.property));
  const extra: Rule[] = optional
    ? [...new Set(copied.map((r) => r.property))].map((property) => ({ property, name: "isOptional", constraints: [], message: "", special: "optional" as const }))
    : [];
  rules.set(to, [...(rules.get(to) ?? []), ...copied, ...extra]);
}

export const propertiesOf = (cls: Function) => [...new Set(rulesOf(cls).map((r) => r.property))]; // eslint-disable-line @typescript-eslint/no-unsafe-function-type

function register(target: object, property: string | symbol, rule: Omit<Rule, "property">) {
  const cls = (target as { constructor: Function }).constructor; // eslint-disable-line @typescript-eslint/no-unsafe-function-type
  rules.set(cls, [...(rules.get(cls) ?? []), { ...rule, property: String(property) }]);
}

function decorator(name: string, message: string, check: (value: unknown, constraints: unknown[], object: Record<string, unknown>) => boolean) {
  return (constraints: unknown[], options?: ValidationOptions) => (target: object, property: string | symbol) =>
    register(target, property, { name, constraints, message, options, check: (v, o) => check(v, constraints, o) });
}

const isNumberValue = (v: unknown): v is number => typeof v === "number" && !Number.isNaN(v);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const URL_RE = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;

const isEmpty = (v: unknown) => v === "" || v === null || v === undefined;
const length = (v: unknown) => (typeof v === "string" ? v.length : -1);

const isString = decorator("isString", "$property must be a string", (v) => typeof v === "string");
const isNumber = decorator("isNumber", "$property must be a number conforming to the specified constraints", (v) => isNumberValue(v) && Number.isFinite(v));
const isInt = decorator("isInt", "$property must be an integer number", (v) => isNumberValue(v) && Number.isInteger(v));
const isBoolean = decorator("isBoolean", "$property must be a boolean value", (v) => typeof v === "boolean");
const isEmail = decorator("isEmail", "$property must be an email", (v) => typeof v === "string" && EMAIL.test(v));
const isNotEmpty = decorator("isNotEmpty", "$property should not be empty", (v) => !isEmpty(v));
const isDefined = decorator("isDefined", "$property should not be null or undefined", (v) => v !== null && v !== undefined);
const min = decorator("min", "$property must not be less than $constraint1", (v, [n]) => isNumberValue(v) && v >= (n as number));
const max = decorator("max", "$property must not be greater than $constraint1", (v, [n]) => isNumberValue(v) && v <= (n as number));
const minLength = decorator("minLength", "$property must be longer than or equal to $constraint1 characters", (v, [n]) => length(v) >= (n as number));
const maxLength = decorator("maxLength", "$property must be shorter than or equal to $constraint1 characters", (v, [n]) => typeof v === "string" && v.length <= (n as number));
const isIn = decorator("isIn", "$property must be one of the following values: $constraint1", (v, [values]) => (values as unknown[]).includes(v));
const isArray = decorator("isArray", "$property must be an array", (v) => Array.isArray(v));
const arrayNotEmpty = decorator("arrayNotEmpty", "$property should not be empty", (v) => Array.isArray(v) && v.length > 0);
const arrayMinSize = decorator("arrayMinSize", "$property must contain at least $constraint1 elements", (v, [n]) => Array.isArray(v) && v.length >= (n as number));
const arrayMaxSize = decorator("arrayMaxSize", "$property must contain no more than $constraint1 elements", (v, [n]) => Array.isArray(v) && v.length <= (n as number));
const isPositive = decorator("isPositive", "$property must be a positive number", (v) => isNumberValue(v) && v > 0);
const isDateString = decorator("isDateString", "$property must be a valid ISO 8601 date string", (v) => typeof v === "string" && ISO_DATE.test(v));
const isUUID = decorator("isUuid", "$property must be a UUID", (v) => typeof v === "string" && UUID.test(v));
const matches = decorator("matches", "$property must match $constraint1 regular expression", (v, [re]) => typeof v === "string" && (re as RegExp).test(v));
const isUrl = decorator("isUrl", "$property must be a URL address", (v) => typeof v === "string" && URL_RE.test(v));
const isObject = decorator("isObject", "$property must be an object", (v) => !!v && typeof v === "object" && !Array.isArray(v));

export const IsString = (o?: ValidationOptions) => isString([], o);
export const IsNumber = (_opts?: object, o?: ValidationOptions) => isNumber([], o);
export const IsInt = (o?: ValidationOptions) => isInt([], o);
export const IsBoolean = (o?: ValidationOptions) => isBoolean([], o);
export const IsEmail = (_opts?: object, o?: ValidationOptions) => isEmail([], o);
export const IsNotEmpty = (o?: ValidationOptions) => isNotEmpty([], o);
export const IsDefined = (o?: ValidationOptions) => isDefined([], o);
export const Min = (n: number, o?: ValidationOptions) => min([n], o);
export const Max = (n: number, o?: ValidationOptions) => max([n], o);
export const MinLength = (n: number, o?: ValidationOptions) => minLength([n], o);
export const MaxLength = (n: number, o?: ValidationOptions) => maxLength([n], o);
export const IsIn = (values: readonly unknown[], o?: ValidationOptions) => isIn([values], o);
export const IsArray = (o?: ValidationOptions) => isArray([], o);
export const ArrayNotEmpty = (o?: ValidationOptions) => arrayNotEmpty([], o);
export const ArrayMinSize = (n: number, o?: ValidationOptions) => arrayMinSize([n], o);
export const ArrayMaxSize = (n: number, o?: ValidationOptions) => arrayMaxSize([n], o);
export const IsPositive = (o?: ValidationOptions) => isPositive([], o);
export const IsDateString = (_opts?: object, o?: ValidationOptions) => isDateString([], o);
export const IsISO8601 = IsDateString;
export const IsUUID = (_version?: unknown, o?: ValidationOptions) => isUUID([], o);
export const Matches = (pattern: RegExp, o?: ValidationOptions) => matches([pattern], o);
export const IsUrl = (_opts?: object, o?: ValidationOptions) => isUrl([], o);
export const IsObject = (o?: ValidationOptions) => isObject([], o);

export function Length(minimum: number, maximum?: number, o?: ValidationOptions) {
  return (target: object, property: string | symbol) => {
    register(target, property, {
      name: "isLength",
      constraints: [minimum, maximum],
      options: o,
      message: "$property must be longer than or equal to $constraint1 characters",
      check: (v) => length(v) >= minimum,
    });
    if (maximum !== undefined)
      register(target, property, {
        name: "isLength",
        constraints: [minimum, maximum],
        options: o,
        message: "$property must be shorter than or equal to $constraint2 characters",
        check: (v) => typeof v === "string" && v.length <= maximum,
      });
  };
}

export function IsEnum(entity: object, o?: ValidationOptions) {
  // A numeric TypeScript enum also maps numbers back to names: keep only the values.
  const values = Object.entries(entity)
    .filter(([key]) => Number.isNaN(Number(key)))
    .map(([, value]) => value);
  return (target: object, property: string | symbol) =>
    register(target, property, {
      name: "isEnum",
      constraints: [values],
      options: o,
      message: `$property must be one of the following values: ${values.join(", ")}`,
      check: (v) => values.includes(v),
    });
}

export const IsOptional = () => (target: object, property: string | symbol) => register(target, property, { name: "isOptional", constraints: [], message: "", special: "optional" });
export const Allow = () => (target: object, property: string | symbol) => register(target, property, { name: "allow", constraints: [], message: "", special: "allow" });
export const ValidateNested = (o?: ValidationOptions) => (target: object, property: string | symbol) =>
  register(target, property, { name: "nestedValidation", constraints: [], message: "nested property $property must be either object or array", options: o, special: "nested" });
export const ValidateIf = (condition: (object: Record<string, unknown>, value: unknown) => boolean) => (target: object, property: string | symbol) =>
  register(target, property, { name: "conditionalValidation", constraints: [], message: "", special: "if", condition });

export class ValidationError {
  target?: object;
  property = "";
  value: unknown;
  constraints?: Record<string, string>;
  children: ValidationError[] = [];
}

export type ValidatorOptions = { whitelist?: boolean; forbidNonWhitelisted?: boolean; skipMissingProperties?: boolean; stopAtFirstError?: boolean };

function format(rule: Rule, value: unknown, each: boolean) {
  const custom = rule.options?.message;
  const template = typeof custom === "function" ? custom({ property: rule.property, value, constraints: rule.constraints }) : (custom ?? rule.message);
  const text = template
    .replace(/\$property/g, rule.property)
    .replace(/\$value/g, String(value))
    .replace(/\$constraint(\d)/g, (_, i) => {
      const c = rule.constraints[Number(i) - 1];
      return Array.isArray(c) ? c.join(", ") : String(c);
    });
  return each && typeof custom !== "string" && typeof custom !== "function" ? `each value in ${text}` : text;
}

function validateObject(object: Record<string, unknown>, options: ValidatorOptions): ValidationError[] {
  const errors: ValidationError[] = [];
  const all = rulesOf(object.constructor);
  const properties = [...new Set(all.map((r) => r.property))];

  if (options.whitelist) {
    for (const key of Object.keys(object)) {
      if (properties.includes(key)) continue;
      if (options.forbidNonWhitelisted) {
        const e = new ValidationError();
        Object.assign(e, { target: object, property: key, value: object[key], constraints: { whitelistValidation: `property ${key} should not exist` } });
        errors.push(e);
      } else delete object[key];
    }
  }

  for (const property of properties) {
    const own = all.filter((r) => r.property === property);
    const value = object[property];
    if (own.some((r) => r.special === "optional") && (value === null || value === undefined)) continue;
    if (own.some((r) => r.special === "if" && !r.condition!(object, value))) continue;
    if (options.skipMissingProperties && (value === null || value === undefined) && !own.some((r) => r.name === "isDefined")) continue;

    const error = new ValidationError();
    Object.assign(error, { target: object, property, value });
    const constraints: Record<string, string> = {};
    for (const rule of own) {
      if (rule.special === "nested") {
        if (Array.isArray(value)) {
          value.forEach((item, i) => {
            if (item && typeof item === "object") {
              const child = new ValidationError();
              Object.assign(child, { target: value, property: String(i), value: item, children: validateObject(item as Record<string, unknown>, options) });
              if (child.children.length) error.children.push(child);
            }
          });
        } else if (value && typeof value === "object") error.children.push(...validateObject(value as Record<string, unknown>, options));
        else constraints[rule.name] = format(rule, value, false);
        continue;
      }
      if (rule.special || !rule.check) continue;
      const each = !!rule.options?.each && Array.isArray(value);
      const ok = each ? (value as unknown[]).every((v) => rule.check!(v, object)) : rule.check(value, object);
      if (!ok && !(rule.name in constraints)) constraints[rule.name] = format(rule, value, each);
      if (!ok && options.stopAtFirstError) break;
    }
    if (Object.keys(constraints).length) error.constraints = constraints;
    if (error.constraints || error.children.length) errors.push(error);
  }
  return errors;
}

export function validateSync(object: object, options: ValidatorOptions = {}) {
  return validateObject(object as Record<string, unknown>, options);
}

export async function validate(object: object, options: ValidatorOptions = {}) {
  return validateSync(object, options);
}

export async function validateOrReject(object: object, options: ValidatorOptions = {}) {
  const errors = validateSync(object, options);
  if (errors.length) throw errors;
}

/** "address.city must be a string": the messages of nested errors, prefixed with their path, as ValidationPipe flattens them. */
export function flattenErrors(errors: ValidationError[], parentPath?: string): string[] {
  const out: string[] = [];
  for (const error of errors) {
    const path = parentPath ? `${parentPath}.${error.property}` : error.property;
    if (error.constraints) out.push(...Object.values(error.constraints).map((m) => (parentPath ? `${parentPath}.${m}` : m)));
    if (error.children?.length) out.push(...flattenErrors(error.children, path));
  }
  return out;
}
