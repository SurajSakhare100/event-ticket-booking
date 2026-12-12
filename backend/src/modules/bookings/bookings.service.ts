import { Booking, BookingStatus, Event } from "@prisma/client";
import { prisma } from "../../config/database";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../utils/errors";
import { EventDTO, toEventDTO } from "../events/events.service";

export interface BookingDTO {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  updatedAt: Date;
  event: EventDTO;
}

type BookingWithEvent = Booking & { event: Event };

function toBookingDTO(booking: BookingWithEvent): BookingDTO {
  return {
    ...booking,
    totalPrice: Number(booking.totalPrice),
    event: toEventDTO(booking.event),
  };
}

export const bookingsService = {
  /**
   * Atomically books tickets for an upcoming event, decrementing seatsAvailable
   * only when enough seats remain.
   */
  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingDTO> {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new NotFoundError("Event not found");
      }

      if (event.dateTime <= new Date()) {
        throw new BadRequestError("Cannot book tickets for an event that has already started");
      }

      const decrementResult = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
        },
        data: {
          seatsAvailable: { decrement: tickets },
        },
      });

      if (decrementResult.count === 0) {
        throw new BadRequestError("Not enough seats available for this event");
      }

      const totalPrice = Number((Number(event.ticketPrice) * tickets).toFixed(2));

      const booking = await tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });

      return toBookingDTO(booking);
    });
  },

  /**
   * Adds seats to an existing event (Admin operation).
   */
  async addSeats(eventId: string, seats: number): Promise<EventDTO> {
    const existing = await prisma.event.findUnique({ where: { id: eventId } });
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: { increment: seats } },
    });

    return toEventDTO(updated);
  },

  /**
   * Lists all bookings made by the specified user, newest first.
   */
  async getUserBookings(userId: string): Promise<BookingDTO[]> {
    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: "desc" },
    });

    return bookings.map(toBookingDTO);
  },

  /**
   * Cancels a confirmed booking belonging to the user before the event starts
   * and atomically returns its tickets to event seatsAvailable.
   */
  async cancelBooking(userId: string, bookingId: string): Promise<BookingDTO> {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!booking) {
        throw new NotFoundError("Booking not found");
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError("You can only cancel your own bookings");
      }

      if (booking.status === BookingStatus.CANCELLED) {
        throw new BadRequestError("Booking has already been cancelled");
      }

      if (booking.event.dateTime <= new Date()) {
        throw new BadRequestError("Cannot cancel a booking after the event has started");
      }

      const cancelResult = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: BookingStatus.CONFIRMED,
        },
        data: {
          status: BookingStatus.CANCELLED,
        },
      });

      if (cancelResult.count === 0) {
        throw new BadRequestError("Booking has already been cancelled");
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });

      const updatedBooking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!updatedBooking) {
        throw new NotFoundError("Booking not found");
      }

      return toBookingDTO(updatedBooking);
    });
  },
};
