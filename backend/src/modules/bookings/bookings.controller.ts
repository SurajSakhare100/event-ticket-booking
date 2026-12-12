import { Request, Response } from "express";
import { UnauthorizedError } from "../../utils/errors";
import { bookingsService } from "./bookings.service";
import {
  addSeatsSchema,
  bookTicketsSchema,
  resourceIdParamSchema,
} from "./bookings.validation";

export async function bookTicketsController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new UnauthorizedError("Authentication is required");
  }

  const { id } = resourceIdParamSchema.parse(req.params);
  const { tickets } = bookTicketsSchema.parse(req.body);
  const booking = await bookingsService.bookTickets(req.user.userId, id, tickets);

  res.status(201).json({
    message: "Tickets booked successfully",
    booking,
  });
}

export async function addSeatsController(req: Request, res: Response): Promise<void> {
  const { id } = resourceIdParamSchema.parse(req.params);
  const { seats } = addSeatsSchema.parse(req.body);
  const event = await bookingsService.addSeats(id, seats);

  res.status(200).json({
    message: "Seats added successfully",
    event,
  });
}

export async function getMyBookingsController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw new UnauthorizedError("Authentication is required");
  }

  const bookings = await bookingsService.getUserBookings(req.user.userId);
  res.status(200).json({ bookings });
}

export async function cancelBookingController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw new UnauthorizedError("Authentication is required");
  }

  const { id } = resourceIdParamSchema.parse(req.params);
  const booking = await bookingsService.cancelBooking(req.user.userId, id);

  res.status(200).json({
    message: "Booking cancelled successfully",
    booking,
  });
}
