import { Router } from "express";
import authController from "./auth.controller.js";

const router = Router();

router.post("/auth/login", (req, res) => {
  return authController.login(req, res);
});

router.post("/auth/refresh-token", (req, res) => {
  return authController.refreshToken(req, res);
});

export default router;
