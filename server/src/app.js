import express from "express";
import cors from "cors";
import cookieParser from 'cookie-parser';
import tenantRoutes from "./routes/platform/tenantRoutes.js";
import tenantMiddleware from './middleware/tenantMiddleware.js';
import authRoutes from './routes/tenant/authRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';
import permissionRoutes from './routes/tenant/permissionRoutes.js';
import brandingRoutes from './routes/tenant/brandingRoutes.js';
import roleRoutes from './routes/tenant/roleRoutes.js';
import errorMiddleware from './middleware/errorMiddleware.js';
import userRoutes from './routes/tenant/userRoutes.js';
import featureRoutes from './routes/tenant/featureRoutes.js';
import invitationRoutes from './routes/tenant/invitationRoutes.js';
import projectRoutes from './routes/tenant/projectRoutes.js';
import requireFeature from './middleware/featureMiddleware.js';
import workspaceRoutes from './routes/tenant/workspaceRoutes.js';
import platformRoutes from './routes/platform/platformRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TenantOS Backend is running!'
  });
});


app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "TenantOS Backend" });
});

app.use("/api/v1/tenants", tenantRoutes);
app.use('/api/v1/auth', tenantMiddleware, authRoutes);
app.use('/api/v1/permissions', tenantMiddleware, authMiddleware, permissionRoutes);
app.use('/api/v1/branding', tenantMiddleware, brandingRoutes);
app.use('/api/v1/roles', tenantMiddleware, authMiddleware, roleRoutes);
app.use('/api/v1/users', tenantMiddleware, authMiddleware, userRoutes);
app.use('/api/v1/features', tenantMiddleware, authMiddleware, featureRoutes);
app.use('/api/v1/invitations', tenantMiddleware, invitationRoutes);
app.use('/api/v1/projects', tenantMiddleware, authMiddleware, requireFeature('projects'), projectRoutes);
app.use('/api/v1/workspace', tenantMiddleware, authMiddleware, workspaceRoutes);
app.use('/api/v1/platform', platformRoutes);

app.get('/api/v1/whoami', tenantMiddleware, (req, res) => {
  res.json({ success: true, data: { tenant: req.tenant, database: req.db.name, models: Object.keys(req.db.models) } });
});  //we will use this endpoint to test, later we will remove it

app.use(errorMiddleware);

export default app;
