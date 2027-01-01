
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import tenantRoutes from "./routes/platform/tenantRoutes.js";
import tenantMiddleware from './middleware/tenantMiddleware.js';
import authRoutes from './routes/tenant/authRoutes.js';
import dashboardRoutes from './routes/tenant/dashboardRoutes.js';
import userRoutes from './routes/tenant/userRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';
import roleRoutes from "./routes/tenant/roleRoutes.js";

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

app.use('/api/v1/auth', tenantMiddleware, authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use(
  '/api/v1/users',
  tenantMiddleware,
  authMiddleware,
  userRoutes
);
app.use(
  "/api/v1/roles",
  tenantMiddleware,
  authMiddleware,
  roleRoutes
);

app.get('/api/v1/whoami', tenantMiddleware, (req, res) => {
  res.json({ success: true, data: { tenant: req.tenant, database: req.db.name, models: Object.keys(req.db.models) } });
});  //we will use this endpoint to test, later we will remove it


export default app;
