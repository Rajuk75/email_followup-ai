import { Router } from "express";
import aiController from "./ai.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.post("/ai/draft-email", protectRoute, (req, res) => {
  return aiController.draftEmail(req, res);
});

router.post("/ai/generate-reply", protectRoute, (req, res) => {
  return aiController.generateReply(req, res);
});

export default router;
