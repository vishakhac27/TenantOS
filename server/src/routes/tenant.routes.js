import { Router } from "express";
import { createTenant, getTenantBySubdomain } from "../controllers/tenant.controller.js";

const router = Router();

router.post("/", createTenant);
router.get("/:subdomain", getTenantBySubdomain);

export default router;