const statusByCode = {
  bad_request: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  payload_too_large: 413,
  unsupported_media_type: 415,
  validation_error: 422,
  rate_limited: 429,
  internal_error: 500,
} as const;

export type ApiErrorCode = keyof typeof statusByCode;

type ApiErrorOptions = {
  /** One message per field, for validation errors. */
  fields?: Record<string, string>;
  /** Extra response headers, such as Retry-After. */
  headers?: Record<string, string>;
};

/**
 * Throw this inside a route handler to send a clean error to the caller.
 * The message is shown to the caller, so never put secrets or internals in it.
 */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fields?: Record<string, string>;
  readonly headers?: Record<string, string>;

  constructor(code: ApiErrorCode, message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = statusByCode[code];
    this.fields = options.fields;
    this.headers = options.headers;
  }
}

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    fields?: Record<string, string>;
    /** Present on unexpected errors. Match it against the server logs. */
    requestId?: string;
  };
};
