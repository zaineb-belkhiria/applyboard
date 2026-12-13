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
    // Only http(s) links: a "javascript:…" link would run code when someone clicks it (XSS)
    url: z
      .union([
        z.literal(""),
        z.string().trim().url("Invalid link (start with https://).").regex(/^https?:\/\//i, "The link must start with http:// or https://."),
      ])
      .optional(),
    source: optionalText(60).optional(),
    status: z.enum(STATUSES, { error: "Invalid status." }).optional(),
    appliedAt: optionalDate.optional(),
    deadline: optionalDate.optional(),
    followUpAt: optionalDate.optional(),
    interviewAt: optionalDate.optional(),
    salary: optionalText(60).optional(),
    contact: z
      .object({
        name: optionalText(80).optional(),
        email: z.union([z.literal(""), z.string().trim().email("Invalid contact e-mail.")]).optional(),
      })
      .optional(),
    notes: optionalText(5000).optional(),
    // The whole list is sent each time (add / tick / remove)
    checklist: z
      .array(
        z.object({
          label: z.string({ error: "Item text is required." }).trim().min(1, "Item text is required.").max(80, "Max 80 characters."),
          done: z.boolean().optional(),
        }),
        { error: "Checklist must be a list." }
      )
      .max(20, "Max 20 documents.")
      .optional(),
  },
  { error: "Request body must be a JSON object." }
);

// For PATCH: the same fields, all optional
export const updateApplicationSchema = createApplicationSchema.partial();
export const SORTS = ["newest", "oldest", "deadline", "company"];

// Rules for ?q=&status=&type=&sort=&page=&limit=
export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES, { error: "Invalid status." }).optional(),
  type: z.enum(TYPES, { error: "Invalid type." }).optional(),
  sort: z.enum(SORTS, { error: "Invalid sort." }).default("newest"),
  // the URL only contains text: "2" → coerce turns it into the number 2
  page: z.coerce.number({ error: "Page must be a number." }).int().min(1, "Page must be 1 or more.").default(1),
  limit: z.coerce.number({ error: "Limit must be a number." }).int().min(1).max(100, "Limit can't be more than 100.").default(10),
});
// PATCH /api/applications/:id/move → { status: "interview", index: 0 }
export const moveSchema = z.object(
  {
    status: z.enum(STATUSES, { error: "Invalid status." }),
    index: z.number({ error: "Index must be a number." }).int().min(0, "Index must be 0 or more."),
  },
  { error: "Request body must be a JSON object." }
);