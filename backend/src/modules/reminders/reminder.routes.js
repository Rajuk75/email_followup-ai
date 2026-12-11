import { Router } from "express";
import reminderController from "./reminder.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.get(
  "/get-all-reminders",
  protectRoute,
  protectRoute,
  protectRoute.checkPermission("VIEW_REMINDERS"),
  (req, res) => {
    return reminderController.list(req, res);
  }
);

router.post(
  "/create-reminder",
  protectRoute,
  protectRoute,
  protectRoute.checkPermission("CREATE_REMINDER"),
  (req, res) => {
    return reminderController.create(req, res);
  }
);

router.patch(
  "/complete-reminder/:id",
  protectRoute,
  protectRoute,
  protectRoute.checkPermission("COMPLETE_REMINDER"),
  (req, res) => {
    return reminderController.markDone(req, res);
  }
);

router.delete(
  "/delete-reminder/:id",
  protectRoute,
  protectRoute,
  protectRoute.checkPermission("DELETE_REMINDER"),
  (req, res) => {
    return reminderController.remove(req, res);
  }
);

export default router;
