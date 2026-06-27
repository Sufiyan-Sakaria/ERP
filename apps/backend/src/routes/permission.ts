import { Router } from "express";
import { asyncHandler } from "../middlewares/asyncHandler";
import { createPermission } from "../controller/permission";

const router = Router();

router.post("/", asyncHandler(createPermission));

export default router;
