import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./docs/swagger.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import importRoutes from "./routes/import.routes.js";
import aiRoutes from "./routes/ai.routes.js";

const app = express();
app.set("trust proxy", 1); // online, requests come through Render's proxy → read the real IP from it (needed by the rate limiter)

// 1) CORS: which websites may call the API (several, separated by commas in .env)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));

// 2) Read JSON bodies → req.body, and cookies → req.cookies
//    ⚠️ These MUST come before every route, otherwise the routes can't read them
app.use(express.json({ limit: "100kb" })); // a full CV or job ad (15,000 characters) is bigger than 10kb
app.use(cookieParser());

// Swagger page: http://localhost:5000/api/docs
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: { persistAuthorization: true },
}));

// 3) Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/import", importRoutes);
app.use("/api", aiRoutes); // /api/ai/extract and /api/profile (keep it LAST: it is mounted on all of /api)

// 4) No route matched → 404 (always AFTER the routes)
app.use((req, res) => {
  res.status(404).json({ message: `Route introuvable : ${req.originalUrl}` });
});

// 5) Error handler (4 parameters, always LAST)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON invalide." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "This text is too long." });
  }
  console.error(err);
  res.status(500).json({ message: "Erreur serveur." });
});

export default app;