import prisma from "../db/prisma.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { setForbidden, setNotAuthorized } from "../utils/responseHelper.js";
import { hasPermission } from "./permissions.js";
import logger from "../utils/logger.js";

const protectRoute = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.cookies?.accessToken;

    if (!token) {
      logger.warn("protectRoute.js >>>> protectRoute() >>>> No token provided");
      return setNotAuthorized(res, { message: "Access denied. No token provided" });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded.id || decoded.tokenType === "refresh") {
      return setNotAuthorized(res, { message: "A user access token is required" });
    }

    const user = await prisma.user.findFirst({
      where: { id: decoded.id, isActive: true },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      logger.warn(`protectRoute.js >>>> User not found or inactive: ${decoded.id}`);
      return setNotAuthorized(res, { message: "User not found or account is inactive" });
    }

    req.user = user;
    logger.debug(`protectRoute.js >>>> Authenticated: ${user.id} (role: ${user.role})`);
    return next();
  } catch (err) {
    logger.error(`protectRoute.js >>>> Token error: ${err.message}`);
    return setNotAuthorized(res, { message: "Invalid or expired token" });
  }
};

const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      logger.error(
        `protectRoute.js >>>> checkPermission(${requiredPermission}) >>>> No user on request`
      );
      return setForbidden(res, { message: "Access denied" });
    }

    if (!hasPermission(user.role, requiredPermission)) {
      logger.warn(
        `protectRoute.js >>>> checkPermission(${requiredPermission}) >>>> DENIED for user ${user.id} (role: ${user.role})`
      );
      return setForbidden(res, {
        message: `Access denied. Required permission: ${requiredPermission}`,
      });
    }

    logger.debug(
      `protectRoute.js >>>> checkPermission(${requiredPermission}) >>>> ALLOWED for user ${user.id} (role: ${user.role})`
    );
    return next();
  };
};

protectRoute.checkPermission = checkPermission;

export { checkPermission };
export default protectRoute;
