import express from "express";
import cors from "cors";
import tenantRoutes from "./routes/tenant.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "TenantOS Backend" });
});

app.use("/api/v1/tenants", tenantRoutes);

export default app;
