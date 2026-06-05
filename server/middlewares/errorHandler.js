import { logError } from "../utils/logger.js";

export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || error.status || 500;
  const message =
    error.type === "entity.parse.failed"
      ? "Invalid JSON payload"
      : error.message || "Internal server error";

  logError("api", error, {
    method: req.method,
    path: req.originalUrl,
    statusCode,
  });

  res.status(statusCode).json({
    success: false,
    message,
  });
};
