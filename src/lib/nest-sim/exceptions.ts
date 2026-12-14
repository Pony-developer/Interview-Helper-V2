/** HttpException and the built-in HTTP exceptions, with the response bodies real Nest sends. */

export const STATUS_TEXT: Record<number, string> = {
  100: "Continue",
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  301: "Moved Permanently",
  302: "Found",
  304: "Not Modified",
  307: "Temporary Redirect",
  308: "Permanent Redirect",
  400: "Bad Request",
  401: "Unauthorized",
  402: "Payment Required",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  406: "Not Acceptable",
  408: "Request Timeout",
  409: "Conflict",
  410: "Gone",
  412: "Precondition Failed",
  413: "Payload Too Large",
  415: "Unsupported Media Type",
  418: "I'm a teapot",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
  501: "Not Implemented",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

const STATUS_NAMES: [string, number][] = [
  ["CONTINUE", 100],
  ["OK", 200],
  ["CREATED", 201],
  ["ACCEPTED", 202],
  ["NO_CONTENT", 204],
  ["MOVED_PERMANENTLY", 301],
  ["FOUND", 302],
  ["NOT_MODIFIED", 304],
  ["TEMPORARY_REDIRECT", 307],
  ["PERMANENT_REDIRECT", 308],
  ["BAD_REQUEST", 400],
  ["UNAUTHORIZED", 401],
  ["PAYMENT_REQUIRED", 402],
  ["FORBIDDEN", 403],
  ["NOT_FOUND", 404],
  ["METHOD_NOT_ALLOWED", 405],
  ["NOT_ACCEPTABLE", 406],
  ["REQUEST_TIMEOUT", 408],
  ["CONFLICT", 409],
  ["GONE", 410],
  ["PRECONDITION_FAILED", 412],
  ["PAYLOAD_TOO_LARGE", 413],
  ["UNSUPPORTED_MEDIA_TYPE", 415],
  ["I_AM_A_TEAPOT", 418],
  ["UNPROCESSABLE_ENTITY", 422],
  ["TOO_MANY_REQUESTS", 429],
  ["INTERNAL_SERVER_ERROR", 500],
  ["NOT_IMPLEMENTED", 501],
  ["BAD_GATEWAY", 502],
  ["SERVICE_UNAVAILABLE", 503],
  ["GATEWAY_TIMEOUT", 504],
];

/** Like a TypeScript numeric enum: HttpStatus.NOT_FOUND === 404 and HttpStatus[404] === "NOT_FOUND". */
export const HttpStatus: Record<string | number, string | number> = {};
for (const [name, code] of STATUS_NAMES) {
  HttpStatus[name] = code;
  HttpStatus[code] = name;
}

export type HttpExceptionOptions = { cause?: unknown; description?: string };

export class HttpException extends Error {
  private readonly response: string | Record<string, unknown>;
  private readonly status: number;

  constructor(response: string | Record<string, unknown>, status: number, options?: HttpExceptionOptions) {
    super();
    this.response = response;
    this.status = status;
    if (options?.cause !== undefined) this.cause = options.cause;
    this.initMessage();
    this.name = this.constructor.name;
  }

  initMessage() {
    if (typeof this.response === "string") this.message = this.response;
    else if (this.response && typeof this.response.message === "string") this.message = this.response.message;
    else this.message = this.constructor.name.match(/[A-Z][a-z]+|[0-9]+/g)?.join(" ") ?? "Error";
  }

  getResponse() {
    return this.response;
  }

  getStatus() {
    return this.status;
  }

  /** The body of a built-in exception: `{ message, error, statusCode }`, or the object you passed. */
  static createBody(objectOrError: unknown, description: string | undefined, statusCode: number): Record<string, unknown> {
    if (objectOrError === undefined || objectOrError === null || objectOrError === "") return { message: description, statusCode };
    if (typeof objectOrError === "string" || Array.isArray(objectOrError)) return { message: objectOrError, error: description, statusCode };
    return objectOrError as Record<string, unknown>;
  }
}

function builtIn(status: number) {
  const description = STATUS_TEXT[status];
  return class extends HttpException {
    constructor(objectOrError?: unknown, descriptionOrOptions?: string | HttpExceptionOptions) {
      const options = typeof descriptionOrOptions === "object" ? descriptionOrOptions : undefined;
      const desc = typeof descriptionOrOptions === "string" ? descriptionOrOptions : (options?.description ?? description);
      super(HttpException.createBody(objectOrError, desc, status), status, options);
    }
  };
}

export class BadRequestException extends builtIn(400) {}
export class UnauthorizedException extends builtIn(401) {}
export class ForbiddenException extends builtIn(403) {}
export class NotFoundException extends builtIn(404) {}
export class MethodNotAllowedException extends builtIn(405) {}
export class NotAcceptableException extends builtIn(406) {}
export class RequestTimeoutException extends builtIn(408) {}
export class ConflictException extends builtIn(409) {}
export class GoneException extends builtIn(410) {}
export class PreconditionFailedException extends builtIn(412) {}
export class PayloadTooLargeException extends builtIn(413) {}
export class UnsupportedMediaTypeException extends builtIn(415) {}
export class ImATeapotException extends builtIn(418) {}
export class UnprocessableEntityException extends builtIn(422) {}
export class InternalServerErrorException extends builtIn(500) {}
export class NotImplementedException extends builtIn(501) {}
export class BadGatewayException extends builtIn(502) {}
export class ServiceUnavailableException extends builtIn(503) {}
export class GatewayTimeoutException extends builtIn(504) {}

/** The exception a status code maps to, for pipes' `errorHttpStatusCode` option. */
export const EXCEPTION_BY_STATUS: Record<number, new (body?: unknown) => HttpException> = {
  400: BadRequestException,
  401: UnauthorizedException,
  403: ForbiddenException,
  404: NotFoundException,
  406: NotAcceptableException,
  409: ConflictException,
  422: UnprocessableEntityException,
  500: InternalServerErrorException,
};

export function exceptionFor(status: number | undefined, body: unknown) {
  const Ctor = EXCEPTION_BY_STATUS[status ?? 400];
  return Ctor ? new Ctor(body) : new HttpException(HttpException.createBody(body, STATUS_TEXT[status!], status!), status!);
}
