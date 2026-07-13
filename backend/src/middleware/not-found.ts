import { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors/AppError.js";

export function notFoundHandler(req: Request, res: Response, next: NextFunction): void {
  next(new AppError(404, "ROUTE_NOT_FOUND", `The requested route ${req.method} ${req.originalUrl} does not exist.`));
}
