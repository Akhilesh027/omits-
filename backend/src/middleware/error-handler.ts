import { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors/AppError.js";
import { logger } from "../config/logger.js";
import { env } from "../config/env.js";
import { ZodError } from "zod";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  const requestId = req.requestId || "unknown";

  // Log error with details
  logger.error({
    message: err.message,
    stack: err.stack,
    requestId,
    statusCode: err.statusCode,
    code: err.code,
  });

  // Zod Validation Errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      errors: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
      requestId,
    });
    return;
  }

  // Custom AppError
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      details: err.details,
      requestId,
    });
    return;
  }

  // Mongoose Cast / Validation Errors
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e: any) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      message: "Database validation failed",
      code: "DATABASE_VALIDATION_ERROR",
      errors,
      requestId,
    });
    return;
  }

  if (err.name === "CastError") {
    res.status(400).json({
      success: false,
      message: `Invalid format for field ${err.path}: ${err.value}`,
      code: "INVALID_FORMAT",
      requestId,
    });
    return;
  }

  // Handle duplicate key error (MongoDB)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    res.status(409).json({
      success: false,
      message: `Duplicate entry: '${err.keyValue[field]}' for field '${field}' already exists.`,
      code: "DUPLICATE_ENTRY",
      requestId,
    });
    return;
  }

  // General server fallback
  const response: any = {
    success: false,
    message: "Internal server error",
    code: "INTERNAL_SERVER_ERROR",
    requestId,
  };

  if (env.NODE_ENV !== "production") {
    response.stack = err.stack;
    response.error = err.message;
  }

  res.status(500).json(response);
}
