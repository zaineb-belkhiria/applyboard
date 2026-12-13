import { z } from "zod";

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
  { language: z.enum(["de", "en"], { error: "Language must be de or en." }).default("de") },
  { error: "Request body must be a JSON object." }
);

export const profileSchema = z.object(
  { cvText: z.string({ error: "cvText must be text." }).max(12000, "Your CV text is too long (max 12,000 characters).") },
  { error: "Request body must be a JSON object." }
);

export const translateSchema = z.object(
  {
    text: z.string({ error: "Nothing to translate." }).trim().min(1, "Nothing to translate.").max(8000, "This text is too long to translate."),
    to: z.enum(["en", "fr", "de"], { error: "Language must be en, fr or de." }),
  },
  { error: "Request body must be a JSON object." }
);