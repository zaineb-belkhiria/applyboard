import express from "express";
import {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
} from "../controllers/application.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { validateId } from "../middleware/validateId.js";
import { validateQuery } from "../middleware/validateQuery.js";
import {
  createApplicationSchema,
  updateApplicationSchema,
  listQuerySchema,
} from "../validators/application.schemas.js";

const router = express.Router();

router.use(protect); // every route below needs to be logged in

router.route("/")
  .get(validateQuery(listQuerySchema), getApplications)
  .post(validate(createApplicationSchema), createApplication);

router.route("/:id")
  .get(validateId, getApplication)
  .patch(validateId, validate(updateApplicationSchema), updateApplication)
  .delete(validateId, deleteApplication);

export default router;