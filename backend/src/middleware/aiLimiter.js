import rateLimit from "express-rate-limit";

// Every AI call costs quota → max 20 per hour and per USER (use after protect)
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => req.user.id,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "You used the AI assistant a lot this hour. Try again later." },
});