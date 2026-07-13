import { Request, Response } from "express";
import mongoose from "mongoose";
import { sendResponse } from "../../shared/http/api-response.js";
import { env } from "../../config/env.js";

export const healthController = {
  getAppHealth: (req: Request, res: Response): void => {
    res.status(200).json(
      sendResponse("Application is healthy", {
        service: "localkart-api",
        environment: env.NODE_ENV,
        status: "up",
        timestamp: new Date().toISOString(),
      })
    );
  },

  getDatabaseHealth: (req: Request, res: Response): void => {
    const isConnected = mongoose.connection.readyState === 1;

    if (!isConnected) {
      res.status(503).json({
        success: false,
        message: "Database service is unavailable",
        code: "DATABASE_UNAVAILABLE",
        data: {
          database: "disconnected",
          readyState: mongoose.connection.readyState,
        },
      });
      return;
    }

    res.status(200).json(
      sendResponse("Database connection is healthy", {
        database: "connected",
        readyState: mongoose.connection.readyState,
      })
    );
  },
};
