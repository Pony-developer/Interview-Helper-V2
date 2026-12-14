/**
 * Nest's Logger, printed through the practice's console. Real Nest also prints the process id and a
 * timestamp; the simulator leaves them out so that a practice prints the same text on every run:
 *   [Nest] LOG [RoutesResolver] CatsController {/cats}:
 */
export type LogLevel = "log" | "error" | "warn" | "debug" | "verbose" | "fatal";

export const ALL_LEVELS: LogLevel[] = ["log", "error", "warn", "debug", "verbose", "fatal"];

export interface LoggerService {
  log(message: unknown, ...optionalParams: unknown[]): unknown;
  error(message: unknown, ...optionalParams: unknown[]): unknown;
  warn(message: unknown, ...optionalParams: unknown[]): unknown;
  debug?(message: unknown, ...optionalParams: unknown[]): unknown;
  verbose?(message: unknown, ...optionalParams: unknown[]): unknown;
  fatal?(message: unknown, ...optionalParams: unknown[]): unknown;
}

type Print = (...args: unknown[]) => void;

export const logState: { print: Print; levels: LogLevel[]; custom: LoggerService | null } = {
  print: () => {},
  levels: ALL_LEVELS,
  custom: null,
};

export function resetLogger(print: Print) {
  logState.print = print;
  logState.levels = ALL_LEVELS;
  logState.custom = null;
}

/** `logger` option of NestFactory.create: false, an array of levels, or a LoggerService. */
export function applyLoggerOption(option: unknown) {
  if (option === false) logState.levels = [];
  else if (Array.isArray(option)) logState.levels = option as LogLevel[];
  else if (option && typeof option === "object") logState.custom = option as LoggerService;
}

const text = (message: unknown) => (typeof message === "string" ? message : JSON.stringify(message, null, 2));

function emit(level: LogLevel, message: unknown, optional: unknown[], ownContext: string | undefined) {
  if (logState.custom) {
    const fn = logState.custom[level] ?? logState.custom.log;
    fn.call(logState.custom, message, ...(ownContext && !optional.length ? [ownContext] : optional));
    return;
  }
  if (!logState.levels.includes(level)) return;
  let context = ownContext;
  const rest = [...optional];
  if (rest.length && typeof rest[rest.length - 1] === "string") context = rest.pop() as string;
  const head = `[Nest] ${level.toUpperCase()} ${context ? `[${context}] ` : ""}`;
  logState.print(head + text(message));
  for (const extra of rest) if (extra !== undefined && !(level === "error" && typeof extra === "string")) logState.print(text(extra));
}

export class Logger implements LoggerService {
  constructor(
    protected context?: string,
    protected options: { timestamp?: boolean } = {},
  ) {}

  log(message: unknown, ...optional: unknown[]) {
    emit("log", message, optional, this.context);
  }
  error(message: unknown, ...optional: unknown[]) {
    emit("error", message, optional, this.context);
  }
  warn(message: unknown, ...optional: unknown[]) {
    emit("warn", message, optional, this.context);
  }
  debug(message: unknown, ...optional: unknown[]) {
    emit("debug", message, optional, this.context);
  }
  verbose(message: unknown, ...optional: unknown[]) {
    emit("verbose", message, optional, this.context);
  }
  fatal(message: unknown, ...optional: unknown[]) {
    emit("fatal", message, optional, this.context);
  }

  static log(message: unknown, context?: string) {
    emit("log", message, [], context);
  }
  static error(message: unknown, ...optional: unknown[]) {
    emit("error", message, optional, undefined);
  }
  static warn(message: unknown, context?: string) {
    emit("warn", message, [], context);
  }
  static debug(message: unknown, context?: string) {
    emit("debug", message, [], context);
  }
  static verbose(message: unknown, context?: string) {
    emit("verbose", message, [], context);
  }
  static overrideLogger(option: LoggerService | LogLevel[] | boolean) {
    if (option === true) logState.levels = ALL_LEVELS;
    else applyLoggerOption(option);
  }
}

/** The ConsoleLogger to extend in a custom logger. */
export class ConsoleLogger extends Logger {}
