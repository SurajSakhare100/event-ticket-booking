import { Prisma } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/errors";

/**
 * Centralized Express error handler translating domain, validation, and Prisma errors
 * into consistent HTTP JSON responses.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    res.status(400).json({
      error: details[0]?.message || "Validation failed",
      details,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({
      error: "A record with the same unique value already exists",
    });
    return;
  }

  if (process.env.NODE_ENV !== "test") {
    console.error("Unhandled error:", err);
  }

  res.status(500).json({
    error: "Internal server error",
  });
}
