import "server-only";

import { z } from "zod";

import { ApiError, type ApiErrorBody } from "@/lib/api/errors";
import { describeError } from "@/lib/log";

const noStore = { "Cache-Control": "no-store" };

function errorResponse(body: ApiErrorBody, status: number, headers?: Record<string, string>): Response {
  return Response.json(body, { status, headers: { ...noStore, ...headers } });
}

function toResponse(error: unknown, request: Request): Response {
  if (error instanceof ApiError) {
    return errorResponse(
      { error: { code: error.code, message: error.message, fields: error.fields } },
      error.status,
      error.headers,
    );
  }

  // Anything else is a bug. Log the detail on the server, send nothing internal to the caller.
  const requestId = crypto.randomUUID();
  const { pathname } = new URL(request.url);
  console.error(`[api] ${request.method} ${pathname} failed (requestId ${requestId}):`, describeError(error));

  return errorResponse(
    { error: { code: "internal_error", message: "Something went wrong. Try again.", requestId } },
    500,
  );
}

/**
 * Wrap every route handler with this. It turns thrown errors into JSON:
 *   { "error": { "code": "...", "message": "..." } }
 */
export function withErrorHandling<Context>(
  handler: (request: Request, context: Context) => Response | Promise<Response>,
) {
  return async (request: Request, context: Context): Promise<Response> => {
    try {
      return await handler(request, context);
    } catch (error) {
      return toResponse(error, request);
    }
  };
}

/** Reads the body, but stops as soon as it passes maxBytes, even if content-length lied. */
async function readBody(request: Request, maxBytes: number, tooLarge: ApiError): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw tooLarge;
    }
    chunks.push(value);
  }

  return new TextDecoder().decode(Buffer.concat(chunks));
}

/** Reads a JSON body and checks it against a zod schema. Throws ApiError when anything is off. */
export async function parseJsonBody<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
  { maxBytes = 100_000 }: { maxBytes?: number } = {},
): Promise<z.infer<Schema>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new ApiError("unsupported_media_type", "Send the body as application/json.");
  }

  const tooLarge = new ApiError("payload_too_large", "The request body is too large.");
  // Cheap check first, so an honest oversized request is refused before it is read.
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) throw tooLarge;

  const text = await readBody(request, maxBytes, tooLarge);

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError("bad_request", "The request body is not valid JSON.");
  }

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "body";
      fields[key] ??= issue.message;
    }
    throw new ApiError("validation_error", "Some fields are missing or wrong.", { fields });
  }

  return parsed.data;
}
