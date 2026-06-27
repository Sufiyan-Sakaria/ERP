import { Router } from "express";
import { asyncHandler } from "../middlewares/asyncHandler";
import { login, register } from "../controller/auth";
const router = Router();

router.use("/register", asyncHandler(register));
router.use("/login", asyncHandler(login));

export default router;
