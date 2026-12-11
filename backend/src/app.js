import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./docs/swagger.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import importRoutes from "./routes/import.routes.js";

const app = express();
app.set("trust proxy", 1); // online, requests come through Render's proxy → read the real IP from it (needed by the rate limiter)

// 1) CORS: which websites may call the API (several, separated by commas in .env)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));

// 2) Read JSON bodies → req.body
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());   // fills req.cookies
// Swagger page: http://localhost:5000/api/docs
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: { persistAuthorization: true },
}));
// 3) Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});
app.use("/api/applications", applicationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/import", importRoutes);
// 4) No route matched → 404 (always AFTER the routes)
app.use((req, res) => {
  res.status(404).json({ message: `Route introuvable : ${req.originalUrl}` });
});

// 5) Error handler (4 parameters, always LAST)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON invalide." });
  }
  console.error(err);
  res.status(500).json({ message: "Erreur serveur." });
});

export default app;