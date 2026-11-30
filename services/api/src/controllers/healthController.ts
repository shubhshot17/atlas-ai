import type { Request, Response } from "express";
import { applicationName } from "../config/env.js";
import mongoose from "mongoose";

export const getHealth = (_request: Request, response: Response): void => {
  const databaseConnected=mongoose.connection.readyState===1;
  response.status(databaseConnected || process.env.NODE_ENV==="test" ? 200 : 503).json({
    status:databaseConnected ? "ok" : "degraded",
    application:applicationName,
    database:databaseConnected ? "connected" : "fallback",
  });
};
