import express from "express";
import {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  getBoard,
  moveApplication,
  getStats,
} from "../controllers/application.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { validateId } from "../middleware/validateId.js";
import { validateQuery } from "../middleware/validateQuery.js";
import { aiLimiter } from "../middleware/aiLimiter.js";
import { analyzeApplication, suggestDocuments, writeCoverLetter } from "../controllers/ai.controller.js";
import { letterSchema } from "../validators/ai.schemas.js";
import {
  createApplicationSchema,
  updateApplicationSchema,
  listQuerySchema,
  moveSchema,
} from "../validators/application.schemas.js";

const router = express.Router();

router.use(protect); // every route below needs to be logged in

router.route("/")
  .get(validateQuery(listQuerySchema), getApplications)
  .post(validate(createApplicationSchema), createApplication);

// ⚠️ "/board" and "/stats" must come BEFORE "/:id", otherwise Express thinks "board" is an id
router.get("/board", getBoard);
router.get("/stats", getStats);
router.patch("/:id/move", validateId, validate(moveSchema), moveApplication);

// AI assistant
router.post("/:id/analyze", validateId, aiLimiter, analyzeApplication);
router.post("/:id/cover-letter", validateId, aiLimiter, validate(letterSchema), writeCoverLetter);
router.post("/:id/checklist/suggest", validateId, aiLimiter, suggestDocuments);

router.route("/:id")
  .get(validateId, getApplication)
  .patch(validateId, validate(updateApplicationSchema), updateApplication)
  .delete(validateId, deleteApplication);

export default router;