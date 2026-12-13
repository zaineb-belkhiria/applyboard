import { z } from "zod";
import { LANGUAGES } from "../constants/languages.js";
import { SKILL_CATEGORIES } from "../constants/profile.js";

// A link must be http(s): "javascript:alert(1)" in an <a href> would run code (XSS)
const link = z
  .union([z.literal(""), z.string().trim().max(200).regex(/^https?:\/\/\S+$/i, "Use a full link starting with https://")])
  .optional();
const shortList = z.array(z.string().trim().min(1).max(60)).max(8, "8 at most.");

export const extractSchema = z.object(
  {
    text: z
      .string({ error: "Paste the text of the job ad." })
      .trim()
      .min(80, "This is too short to be a job ad. Paste the whole text.")
      .max(15000, "This text is too long (max 15,000 characters)."),
  },
  { error: "Request body must be a JSON object." }
);

export const letterSchema = z.object(
  { language: z.enum(LANGUAGES, { error: "Unknown language." }).default("en") },
  { error: "Request body must be a JSON object." }
);

export const profileSchema = z
  .object(
    {
      name: z.string().trim().min(2, "At least 2 characters.").max(60).optional(),
      headline: z.string().trim().max(120, "120 characters at most.").optional(),
      location: z.string().trim().max(80).optional(),
      links: z.object({ linkedin: link, github: link, portfolio: link }).optional(),
      targetRoles: shortList.optional(),
      targetLocations: shortList.optional(),
      skills: z
        .array(z.object({ name: z.string().trim().min(1).max(40), category: z.enum(SKILL_CATEGORIES, { error: "Unknown category." }) }))
        .max(60, "60 skills at most.")
        .optional(),
      cvText: z.string({ error: "cvText must be text." }).max(12000, "Your CV text is too long (max 12,000 characters).").optional(),
      weeklyGoal: z.coerce.number({ error: "The goal must be a number." }).int().min(1, "At least 1.").max(50, "At most 50.").optional(),
    },
    { error: "Request body must be a JSON object." }
  )
  .refine((data) => Object.keys(data).length > 0, { error: "Nothing to update." });

export const translateSchema = z.object(
  {
    text: z.string({ error: "Nothing to translate." }).trim().min(1, "Nothing to translate.").max(8000, "This text is too long to translate."),
    to: z.enum(LANGUAGES, { error: "Unknown language." }),
  },
  { error: "Request body must be a JSON object." }
);
