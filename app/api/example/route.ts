import { z } from "zod";

import { ApiError } from "@/lib/api/errors";
import { parseJsonBody, withErrorHandling } from "@/lib/api/handler";
import { internalPagesEnabled } from "@/lib/internal";

// Example route. It shows the pattern and gives you something to test. Delete it when you add real routes.

const bodySchema = z.object({
  name: z.string({ error: "Enter a name." }).trim().min(1, "Enter a name.").max(80, "Keep the name under 80 characters."),
});

export const POST = withErrorHandling(async (request) => {
  // Example only: off unless internal pages are on (see lib/internal.ts).
  if (!internalPagesEnabled()) throw new ApiError("not_found", "Not found.");

  const { name } = await parseJsonBody(request, bodySchema);
  return Response.json({ message: `Hello, ${name}.` });
});
