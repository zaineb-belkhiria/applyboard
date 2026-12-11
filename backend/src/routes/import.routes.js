import express from "express";
import rateLimit from "express-rate-limit";
import { importFromUrl } from "../controllers/import.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { importSchema } from "../validators/import.schemas.js";

const router = express.Router();

// Our server downloads pages for the user → limit it, so nobody can use it as a free robot
const importLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 30,
  keyGenerator: (req) => req.user.id, // per USER (protect runs first)
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many imports, try again in an hour." },
});

router.post("/", protect, importLimiter, validate(importSchema), importFromUrl);

export default router;