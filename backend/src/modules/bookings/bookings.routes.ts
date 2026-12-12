import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth.middleware";
import {
  addSeatsController,
  bookTicketsController,
  cancelBookingController,
  getMyBookingsController,
} from "./bookings.controller";

export const bookingsRouter = Router();
export const eventBookingsRouter = Router();

bookingsRouter.use(authenticate);
bookingsRouter.get("/me", getMyBookingsController);
bookingsRouter.post("/:id/cancel", cancelBookingController);

eventBookingsRouter.use(authenticate);
eventBookingsRouter.post("/:id/book", bookTicketsController);
eventBookingsRouter.post("/:id/add-seats", requireRole(Role.ADMIN), addSeatsController);
