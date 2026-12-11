import responseStatus from "./responseStatus.json" with { type: "json" };

function formatErrorPayload(data) {
  if (!data) return { message: "An error occurred" };
  if (typeof data === "string") return { message: data };
  if (data instanceof Error) return { message: data.message };
  if (typeof data === "object") {
    return { message: data.message || "An error occurred", ...data };
  }
  return { message: "An error occurred" };
}

export function setSuccess(res, data) {
  return res.status(responseStatus.STATUS_SUCCESS_OK).json({
    success: true,
    ...data,
  });
}

export function setCreateSuccess(res, data) {
  return res.status(responseStatus.STATUS_SUCCESS_CREATED).json({
    success: true,
    ...data,
  });
}

export function setNotAuthorized(res, data) {
  return res.status(responseStatus.NOT_AUTHORIZED).json({
    success: false,
    ...formatErrorPayload(data),
  });
}

export function setNotFoundError(res, data) {
  return res.status(responseStatus.NOT_FOUND).json({
    success: false,
    ...formatErrorPayload(data),
  });
}

export function setForbidden(res, data) {
  return res.status(responseStatus.FORBIDDEN).json({
    success: false,
    ...formatErrorPayload(data),
  });
}

export function setBadRequest(res, data) {
  return res.status(responseStatus.BAD_REQUEST).json({
    success: false,
    ...formatErrorPayload(data),
  });
}

export function setConflictError(res, data) {
  return res.status(responseStatus.CONFLICT).json({
    success: false,
    ...formatErrorPayload(data),
  });
}

export function setServerError(res, data) {
  return res.status(responseStatus.INTERNAL_SERVER_ERROR).json({
    success: false,
    ...formatErrorPayload(data),
  });
}

export default {
  setSuccess,
  setCreateSuccess,
  setNotAuthorized,
  setNotFoundError,
  setForbidden,
  setBadRequest,
  setConflictError,
  setServerError,
};
