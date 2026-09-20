export class ServiceError extends Error {
  constructor(message, code = "SERVICE_ERROR", cause) {
    super(message);
    this.name = "ServiceError";
    this.code = code;
    this.cause = cause;
  }
}

export function isAbortError(error) {
  return error?.name === "AbortError";
}
