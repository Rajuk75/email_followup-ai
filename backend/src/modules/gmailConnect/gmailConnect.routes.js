import { Router } from "express";
import gmailConnectController from "./gmailConnect.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.get("/gmail/connect", (req, res) => {
  return gmailConnectController.redirectToGoogle(req, res);
});

router.get("/gmail/callback", (req, res) => {
  return gmailConnectController.googleCallback(req, res);
});

router.get(
  "/gmail/accounts",
  protectRoute,
  protectRoute.checkPermission("GET_GMAIL_ACCOUNTS"),
  (req, res) => {
    return gmailConnectController.listAccounts(req, res);
  }
);

export default router;
