import { z } from "zod";

// What a signup request must contain
export const signupSchema = z.object(
  {
    name: z
      .string({ error: "Name is required." })
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(60, "Name is too long."),
    email: z
      .string({ error: "E-mail is required." })
      .trim()
      .toLowerCase()
      .email("Invalid e-mail address."),
    password: z
      .string({ error: "Password is required." })
      .min(8, "Password must be at least 8 characters.")
      .max(100, "Password is too long."),
  },
  { error: "Request body must be a JSON object." }
);

// What a login request must contain
export const loginSchema = z.object(
  {
    email: z.string({ error: "E-mail is required." }).trim().toLowerCase().email("Invalid e-mail address."),
    password: z.string({ error: "Password is required." }).min(1, "Password is required."),
  },
  { error: "Request body must be a JSON object." }
);