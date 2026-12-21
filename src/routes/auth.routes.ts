import { Router } from "express";
import { register, login, getMe, demo } from "../controllers/auth.controller";
import { demoRateLimit } from "../middlewares/demoRateLimit.middleware";
import { validate } from "../middlewares/validate.middleware";
import { registerSchema, loginSchema } from "../validators/auth.validator";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/demo", demoRateLimit, demo);
router.get("/me", authMiddleware, getMe);

export default router;
