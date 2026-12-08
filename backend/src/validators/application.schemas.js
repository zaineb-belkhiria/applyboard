import { z } from "zod";
import { STATUSES, TYPES } from "../constants/applications.js";

// "" from an empty form field → null (no date)
const optionalDate = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  z.coerce.date({ error: "Invalid date." }).nullable()
);

const optionalText = (max) => z.string().trim().max(max, `Max ${max} characters.`);

export const createApplicationSchema = z.object(
  {
    company: z.string({ error: "Company is required." }).trim().min(1, "Company is required.").max(100),
    position: z.string({ error: "Position is required." }).trim().min(1, "Position is required.").max(120),
    location: optionalText(100).optional(),
    type: z.enum(TYPES, { error: "Invalid type." }).optional(),
    url: z.union([z.literal(""), z.string().trim().url("Invalid link (start with https://).")]).optional(),
    source: optionalText(60).optional(),
    status: z.enum(STATUSES, { error: "Invalid status." }).optional(),
    appliedAt: optionalDate.optional(),
    deadline: optionalDate.optional(),
    followUpAt: optionalDate.optional(),
    salary: optionalText(60).optional(),
    contact: z
      .object({
        name: optionalText(80).optional(),
        email: z.union([z.literal(""), z.string().trim().email("Invalid contact e-mail.")]).optional(),
      })
      .optional(),
    notes: optionalText(5000).optional(),
  },
  { error: "Request body must be a JSON object." }
);

// For PATCH: the same fields, all optional
export const updateApplicationSchema = createApplicationSchema.partial();