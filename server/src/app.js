
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import tenantRoutes from "./routes/platform/tenantRoutes.js";
import tenantMiddleware from "./middleware/tenantMiddleware.js";
import authRoutes from "./routes/tenant/authRoutes.js";
import roleRoutes from "./routes/platform/roleRoutes.js";
import brandingRoutes from './routes/platform/brandingRoutes.js';


const app = express();


// Global middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TenantOS Backend is running!",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "TenantOS Backend",
  });
});

// API routes
app.use("/api/v1/tenants", tenantRoutes);
app.use("/api/v1/auth", tenantMiddleware, authRoutes);
app.use("/api/v1/roles", roleRoutes);
app.use('/api/v1/branding', brandingRoutes);


// Temporary tenant testing endpoint
app.get("/api/v1/whoami", tenantMiddleware, (req, res) => {
  res.json({
    success: true,
    data: {
      tenant: req.tenant,
      database: req.db.name,
      models: Object.keys(req.db.models),
    },
  });
});

export default app;
