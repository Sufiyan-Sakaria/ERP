import { Router } from "express";
import userRoutes from "./user";
import roleRoutes from "./role";
import authRoutes from "./auth";
import permissionRoutes from "./permission";

const router = Router();

router.use("/user", userRoutes);
router.use("/role", roleRoutes);
router.use("/auth", authRoutes);
router.use("/permission", permissionRoutes);

export default router;
