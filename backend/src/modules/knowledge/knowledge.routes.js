import { Router } from "express";
import knowledgeController from "./knowledge.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.post("/knowledge/docs", protectRoute, (req, res) => {
  return knowledgeController.uploadDoc(req, res);
});

router.get("/knowledge/docs", protectRoute, (req, res) => {
  return knowledgeController.listDocs(req, res);
});

export default router;
