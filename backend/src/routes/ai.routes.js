import express from "express";
import { extractFromText, extractSkills, getProfile, reviewCv, translateText, updateProfile } from "../controllers/ai.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { aiLimiter } from "../middleware/aiLimiter.js";
import { extractSchema, profileSchema, translateSchema } from "../validators/ai.schemas.js";

const router = express.Router();

// protect on each route (not router.use): this router is mounted on "/api",
// so router.use(protect) would also answer 401 to unknown URLs instead of 404
router.post("/ai/extract", protect, aiLimiter, validate(extractSchema), extractFromText);
router.post("/ai/translate", protect, aiLimiter, validate(translateSchema), translateText);
router.post("/ai/cv/skills", protect, aiLimiter, extractSkills);
router.post("/ai/cv/review", protect, aiLimiter, reviewCv);
router.get("/profile", protect, getProfile);
router.patch("/profile", protect, validate(profileSchema), updateProfile);

export default router;
