import { z } from "zod";

export const importSchema = z.object(
  {
    url: z.string({ error: "A link is required." }).trim().url("This is not a valid link.").max(2000),
  },
  { error: "Request body must be a JSON object." }
);