import { Router } from "express";
import userController from "./user.controller.js";
import protectRoute from "../../middlewares/protectRoute.js";

const router = Router();

router.post(
  "/users/register",
  protectRoute,
  protectRoute.checkPermission("CREATE_USER"),
  (req, res) => {
    return userController.register(req, res);
  }
);

router.get(
  "/users/me",
  protectRoute,
  protectRoute.checkPermission("GET_USER_BY_ID"),
  (req, res) => {
    return userController.getMe(req, res);
  }
);

export default router;
