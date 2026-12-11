import { Router } from "express";
import gmailController from "./gmail.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.post("/gmail/send", protectRoute, (req, res) => {
  return gmailController.sendEmail(req, res);
});

router.get("/gmail/tracked-mails", protectRoute, (req, res) => {
  return gmailController.getTrackedMails(req, res);
});

router.post("/gmail/reply", protectRoute, (req, res) => {
  return gmailController.replyToEmail(req, res);
});

export default router;
