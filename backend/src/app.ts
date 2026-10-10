import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { requireAuth } from "./middleware/auth";
import { errorHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/auth";
import customerRoutes from "./routes/customers";
import orderRoutes from "./routes/orders";
import paymentRoutes from "./routes/payments";
import expenseRoutes from "./routes/expenses";
import staffRoutes from "./routes/staff";
import productionRoutes from "./routes/production";
import attendanceRoutes from "./routes/attendance";
import staffAdvanceRoutes from "./routes/staffAdvances";
import payrollRoutes from "./routes/payroll";
import dashboardRoutes from "./routes/dashboard";
import reportRoutes from "./routes/reports";
import settingsRoutes from "./routes/settings";

// Design Studio routes
import designRoutes from "./routes/designs";
import measurementRoutes from "./routes/measurements";
import productionStageRoutes from "./routes/production-stages";
import trialRoutes from "./routes/trials";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, or server-to-server)
        if (!origin) return callback(null, true);
        const corsOrigin = process.env.CORS_ORIGIN || "";
        const allowed = [
          corsOrigin,
          "http://localhost:5173",
          "http://127.0.0.1:5173",
          "http://localhost:3000",
        ].filter(Boolean);
        // Allow any *.vercel.app domain (covers preview deployments too)
        if (allowed.includes(origin) || origin.endsWith(".vercel.app")) {
          return callback(null, true);
        }
        return callback(null, true); // Dev-friendly fallback
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "10mb" })); // 10mb to allow base64 sketch/image data
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 1000,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  // Public
  app.use("/api/auth", authRoutes);

  // Everything else requires a signed-in session
  app.use("/api/customers", requireAuth, customerRoutes);
  app.use("/api/customers/:id/measurements", requireAuth, measurementRoutes);

  app.use("/api/orders", requireAuth, orderRoutes);
  app.use("/api/orders/:id/design", requireAuth, designRoutes);
  app.use("/api/orders/:id/production", requireAuth, productionStageRoutes);
  app.use("/api/orders/:id/trials", requireAuth, trialRoutes);

  app.use("/api/payments", requireAuth, paymentRoutes);
  app.use("/api/expenses", requireAuth, expenseRoutes);
  app.use("/api/staff", requireAuth, staffRoutes);
  app.use("/api/production", requireAuth, productionRoutes);
  app.use("/api/attendance", requireAuth, attendanceRoutes);
  app.use("/api/staff-advances", requireAuth, staffAdvanceRoutes);
  app.use("/api/payroll", requireAuth, payrollRoutes);
  app.use("/api/dashboard", requireAuth, dashboardRoutes);
  app.use("/api/reports", requireAuth, reportRoutes);
  app.use("/api/settings", requireAuth, settingsRoutes);

  app.use((req, res) => res.status(404).json({ error: "That page or resource doesn't exist." }));
  app.use(errorHandler);

  return app;
}
