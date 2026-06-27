import { Router } from "express";
import { asyncHandler } from "../middlewares/asyncHandler";
import { createRole } from "../controller/role";

const router = Router();

router.post("/", asyncHandler(createRole));

export default router;
