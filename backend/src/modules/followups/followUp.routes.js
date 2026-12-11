import { Router } from "express";
import followUpController from "./followUp.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.get(
  "/followups",
  protectRoute,
  protectRoute.checkPermission("VIEW_FOLLOWUPS"),
  (req, res) => {
    return followUpController.list(req, res);
  }
);

router.post(
  "/followups",
  protectRoute,
  protectRoute.checkPermission("CREATE_FOLLOWUP"),
  (req, res) => {
    return followUpController.create(req, res);
  }
);

router.patch(
  "/followups/:id/resolve",
  protectRoute,
  protectRoute.checkPermission("RESOLVE_FOLLOWUP"),
  (req, res) => {
    return followUpController.resolve(req, res);
  }
);

router.patch(
  "/followups/:id/snooze",
  protectRoute,
  protectRoute.checkPermission("SNOOZE_FOLLOWUP"),
  (req, res) => {
    return followUpController.snooze(req, res);
  }
);

export default router;
