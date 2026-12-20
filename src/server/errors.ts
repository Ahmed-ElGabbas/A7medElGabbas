const NAMES: Record<number, string> = {
  400: "BadRequestException",
  401: "UnauthorizedException",
  403: "ForbiddenException",
  404: "NotFoundException",
  409: "ConflictException",
  413: "PayloadTooLargeException",
  429: "ThrottlerException",
  503: "ServiceUnavailableException",
};

/** An error whose message is safe to show to the caller. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string | string[],
    readonly headers?: Record<string, string>,
  ) {
    super(Array.isArray(messages) ? messages.join("; ") : messages);
    this.name = NAMES[status] ?? "HttpException";
  }
}

export const badRequest = (message: string | string[]) => new HttpError(400, message);
export const unauthorized = (message: string) => new HttpError(401, message);
export const notFound = (message: string) => new HttpError(404, message);

/** A dashboard source that still has to be set up. The message says how. */
export class NotConnected extends Error {}
