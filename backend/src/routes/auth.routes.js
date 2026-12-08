import express from "express";
import rateLimit from "express-rate-limit";
import { signup, login, logout, me } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { signupSchema, loginSchema } from "../validators/auth.schemas.js";

const router = express.Router();

// Max 10 login / signup attempts per 15 minutes from the same IP address
// Max 10 FAILED attempts per 15 minutes online (100 on your PC, to test freely)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === "production" ? 10 : 100,
  skipSuccessfulRequests: true, // a successful login doesn't count
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many attempts, try again in 15 minutes." },
});

router.post("/signup", authLimiter, validate(signupSchema), signup);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;