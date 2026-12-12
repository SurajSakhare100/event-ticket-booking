import { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "../../config/database";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../utils/errors";
import { bookingsService } from "./bookings.service";

const mockTx = {
  event: {
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  booking: {
    create: jest.fn(),
    findUnique: jest.fn(),
    updateMany: jest.fn(),
  },
};

jest.mock("../../config/database", () => ({
  prisma: {
    $transaction: jest.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
    event: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    booking: {
      findMany: jest.fn(),
    },
  },
}));

const mockedPrismaEvent = prisma.event as unknown as {
  findUnique: jest.Mock;
  update: jest.Mock;
};
const mockedPrismaBooking = prisma.booking as unknown as {
  findMany: jest.Mock;
};

describe("Bookings Service - Unit Tests", () => {
  const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const nowDate = new Date("2026-12-12T10:00:00.000Z");

  const makeEvent = (overrides: Record<string, unknown> = {}) => ({
    id: "evt-1",
    eventCode: "EVT-001",
    name: "Synthwave Concert",
    venue: "Main Arena",
    category: "concert",
    dateTime: futureDate,
    ticketPrice: new Prisma.Decimal("50.25"),
    seatsAvailable: 10,
    createdAt: nowDate,
    updatedAt: nowDate,
    ...overrides,
  });

  const makeBooking = (overrides: Record<string, unknown> = {}) => ({
    id: "bkg-1",
    userId: "user-1",
    eventId: "evt-1",
    tickets: 2,
    totalPrice: new Prisma.Decimal("100.50"),
    status: BookingStatus.CONFIRMED,
    bookedAt: nowDate,
    updatedAt: nowDate,
    event: makeEvent(),
    ...overrides,
  });

  describe("bookTickets", () => {
    it("books tickets atomically, decrements seats, and calculates totalPrice", async () => {
      mockTx.event.findUnique.mockResolvedValue(makeEvent({ seatsAvailable: 10 }));
      mockTx.event.updateMany.mockResolvedValue({ count: 1 });
      mockTx.booking.create.mockResolvedValue(makeBooking({ tickets: 2 }));

      const booking = await bookingsService.bookTickets("user-1", "evt-1", 2);

      expect(mockTx.event.updateMany).toHaveBeenCalledWith({
        where: { id: "evt-1", seatsAvailable: { gte: 2 } },
        data: { seatsAvailable: { decrement: 2 } },
      });
      expect(mockTx.booking.create).toHaveBeenCalledWith({
        data: {
          userId: "user-1",
          eventId: "evt-1",
          tickets: 2,
          totalPrice: 100.5,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });
      expect(booking.totalPrice).toBe(100.5);
      expect(booking.status).toBe(BookingStatus.CONFIRMED);
    });

    it("throws NotFoundError when event does not exist", async () => {
      mockTx.event.findUnique.mockResolvedValue(null);

      await expect(bookingsService.bookTickets("user-1", "missing", 2)).rejects.toThrow(
        NotFoundError
      );
      expect(mockTx.event.updateMany).not.toHaveBeenCalled();
    });

    it("throws BadRequestError when event dateTime has already passed", async () => {
      mockTx.event.findUnique.mockResolvedValue(makeEvent({ dateTime: pastDate }));

      await expect(bookingsService.bookTickets("user-1", "evt-1", 1)).rejects.toThrow(
        BadRequestError
      );
      expect(mockTx.event.updateMany).not.toHaveBeenCalled();
    });

    it("throws BadRequestError when requested tickets exceed seatsAvailable", async () => {
      mockTx.event.findUnique.mockResolvedValue(makeEvent({ seatsAvailable: 3 }));
      mockTx.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(bookingsService.bookTickets("user-1", "evt-1", 5)).rejects.toThrow(
        BadRequestError
      );
      expect(mockTx.booking.create).not.toHaveBeenCalled();
    });
  });

  describe("addSeats", () => {
    it("throws NotFoundError if event does not exist", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(null);

      await expect(bookingsService.addSeats("missing", 25)).rejects.toThrow(NotFoundError);
      expect(mockedPrismaEvent.update).not.toHaveBeenCalled();
    });

    it("increments seatsAvailable by the given amount", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(makeEvent({ seatsAvailable: 10 }));
      mockedPrismaEvent.update.mockResolvedValue(makeEvent({ seatsAvailable: 60 }));

      const updated = await bookingsService.addSeats("evt-1", 50);

      expect(mockedPrismaEvent.update).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        data: { seatsAvailable: { increment: 50 } },
      });
      expect(updated.seatsAvailable).toBe(60);
    });
  });

  describe("getUserBookings", () => {
    it("returns bookings belonging to the user ordered by newest first", async () => {
      mockedPrismaBooking.findMany.mockResolvedValue([makeBooking()]);

      const bookings = await bookingsService.getUserBookings("user-1");

      expect(mockedPrismaBooking.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        include: { event: true },
        orderBy: { bookedAt: "desc" },
      });
      expect(bookings).toHaveLength(1);
      expect(bookings[0].totalPrice).toBe(100.5);
      expect(bookings[0].event.ticketPrice).toBe(50.25);
    });
  });

  describe("cancelBooking", () => {
    it("cancels booking, marks status CANCELLED, and restores event seats", async () => {
      mockTx.booking.findUnique
        .mockResolvedValueOnce(makeBooking({ userId: "user-1", tickets: 3 }))
        .mockResolvedValueOnce(
          makeBooking({
            userId: "user-1",
            tickets: 3,
            status: BookingStatus.CANCELLED,
            event: makeEvent({ seatsAvailable: 13 }),
          })
        );
      mockTx.booking.updateMany.mockResolvedValue({ count: 1 });
      mockTx.event.update.mockResolvedValue(makeEvent({ seatsAvailable: 13 }));

      const cancelled = await bookingsService.cancelBooking("user-1", "bkg-1");

      expect(mockTx.booking.updateMany).toHaveBeenCalledWith({
        where: { id: "bkg-1", status: BookingStatus.CONFIRMED },
        data: { status: BookingStatus.CANCELLED },
      });
      expect(mockTx.event.update).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        data: { seatsAvailable: { increment: 3 } },
      });
      expect(cancelled.status).toBe(BookingStatus.CANCELLED);
    });

    it("throws ForbiddenError when another user tries to cancel", async () => {
      mockTx.booking.findUnique.mockResolvedValue(makeBooking({ userId: "owner-1" }));

      await expect(bookingsService.cancelBooking("other-user", "bkg-1")).rejects.toThrow(
        ForbiddenError
      );
      expect(mockTx.booking.updateMany).not.toHaveBeenCalled();
    });

    it("throws BadRequestError when booking is already cancelled", async () => {
      mockTx.booking.findUnique.mockResolvedValue(
        makeBooking({ userId: "user-1", status: BookingStatus.CANCELLED })
      );

      await expect(bookingsService.cancelBooking("user-1", "bkg-1")).rejects.toThrow(
        BadRequestError
      );
      expect(mockTx.event.update).not.toHaveBeenCalled();
    });

    it("throws BadRequestError when event has already started", async () => {
      mockTx.booking.findUnique.mockResolvedValue(
        makeBooking({ userId: "user-1", event: makeEvent({ dateTime: pastDate }) })
      );

      await expect(bookingsService.cancelBooking("user-1", "bkg-1")).rejects.toThrow(
        BadRequestError
      );
      expect(mockTx.booking.updateMany).not.toHaveBeenCalled();
    });
  });
});
