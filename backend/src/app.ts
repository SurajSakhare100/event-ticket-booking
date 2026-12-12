import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.routes";
import { bookingsRouter, eventBookingsRouter } from "./modules/bookings/bookings.routes";
import { eventsRouter } from "./modules/events/events.routes";
import { NotFoundError } from "./utils/errors";

/**
 * Creates and configures the Express application without binding to a network port.
 */
export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "http://localhost:5173",
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/events", eventsRouter);
  app.use("/api/events", eventBookingsRouter);
  app.use("/api/bookings", bookingsRouter);

  app.use((_req, _res, next) => {
    next(new NotFoundError("Route not found"));
  });

  app.use(errorHandler);

  return app;
}

export const app = createApp();
