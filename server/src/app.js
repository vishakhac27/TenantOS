import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import tenantRoutes from './routes/platform/tenantRoutes.js';
import platformAuthRoutes from './routes/platform/platformAuthRoutes.js';
import platformRoutes from './routes/platform/platformRoutes.js';

import authRoutes from './routes/tenant/authRoutes.js';
import brandingRoutes from './routes/tenant/brandingRoutes.js';
import permissionRoutes from './routes/tenant/permissionRoutes.js';
import roleRoutes from './routes/tenant/roleRoutes.js';
import userRoutes from './routes/tenant/userRoutes.js';
import featureRoutes from './routes/tenant/featureRoutes.js';
import invitationRoutes from './routes/tenant/invitationRoutes.js';
import projectRoutes from './routes/tenant/projectRoutes.js';
import workspaceRoutes from './routes/tenant/workspaceRoutes.js';
import billingRoutes from './routes/tenant/billingRoutes.js';

import tenantMiddleware from './middleware/tenantMiddleware.js';
import authMiddleware from './middleware/authMiddleware.js';
import platformAuthMiddleware from './middleware/platformAuthMiddleware.js';
import requireFeature from './middleware/featureMiddleware.js';
import errorMiddleware from './middleware/errorMiddleware.js';

const app = express();


// Global middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'TenantOS Backend' });
});

// ---- platform side: no company in the address ----
app.use('/api/v1/tenants', tenantRoutes); // register a company, check a subdomain
app.use('/api/v1/platform/auth', platformAuthRoutes); // must come before the protected platform routes
app.use('/api/v1/platform', platformAuthMiddleware, platformRoutes);

// ---- company side: the company comes from the address ----
app.get('/api/v1/whoami', tenantMiddleware, (req, res) => {
  // temporary test route
  res.json({ success: true, data: { tenant: req.tenant, database: req.db.name, models: Object.keys(req.db.models) } });
});

app.use('/api/v1/auth', tenantMiddleware, authRoutes);
app.use('/api/v1/branding', tenantMiddleware, brandingRoutes); // GET is public, PUT checks login itself
app.use('/api/v1/invitations', tenantMiddleware, invitationRoutes); // verify and accept are public
app.use('/api/v1/permissions', tenantMiddleware, authMiddleware, permissionRoutes);
app.use('/api/v1/roles', tenantMiddleware, authMiddleware, roleRoutes);
app.use('/api/v1/users', tenantMiddleware, authMiddleware, userRoutes);
app.use('/api/v1/features', tenantMiddleware, authMiddleware, featureRoutes);
app.use('/api/v1/projects', tenantMiddleware, authMiddleware, requireFeature('projects'), projectRoutes);
app.use('/api/v1/workspace', tenantMiddleware, authMiddleware, workspaceRoutes);
app.use('/api/v1/billing', tenantMiddleware, authMiddleware, billingRoutes);

app.use(errorMiddleware); // always the last app.use

export default app;