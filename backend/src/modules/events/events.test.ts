import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";
import { BadRequestError, ConflictError, NotFoundError } from "../../utils/errors";
import { eventsService } from "./events.service";

jest.mock("../../config/database", () => ({
  prisma: {
    event: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const mockedPrismaEvent = prisma.event as unknown as {
  findUnique: jest.Mock;
  findMany: jest.Mock;
  create: jest.Mock;
  update: jest.Mock;
  delete: jest.Mock;
};

describe("Events Service - Unit Tests", () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const baseTimestamps = {
    createdAt: new Date("2026-12-12T10:00:00.000Z"),
    updatedAt: new Date("2026-12-12T10:00:00.000Z"),
  };

  const makeDbEvent = (overrides: Record<string, unknown> = {}) => ({
    id: "evt-1",
    eventCode: "EVT-001",
    name: "Rock Concert",
    venue: "Main Arena",
    category: "concert",
    dateTime: futureDate,
    ticketPrice: new Prisma.Decimal("99.50"),
    seatsAvailable: 100,
    ...baseTimestamps,
    ...overrides,
  });

  describe("createEvent", () => {
    it("creates an event with unique eventCode and normalizes category", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(null);
      mockedPrismaEvent.create.mockImplementation(async ({ data }) =>
        makeDbEvent({
          eventCode: data.eventCode,
          name: data.name,
          venue: data.venue,
          category: data.category,
          dateTime: data.dateTime,
          ticketPrice: new Prisma.Decimal(String(data.ticketPrice)),
          seatsAvailable: data.seatsAvailable,
        })
      );

      const created = await eventsService.createEvent({
        eventCode: "  EVT-001  ",
        name: "  Rock Concert ",
        venue: " Main Arena ",
        category: "Concert",
        dateTime: futureDate,
        ticketPrice: 99.5,
        seatsAvailable: 100,
      });

      expect(mockedPrismaEvent.findUnique).toHaveBeenCalledWith({
        where: { eventCode: "EVT-001" },
      });
      expect(created).toMatchObject({
        id: "evt-1",
        eventCode: "EVT-001",
        name: "Rock Concert",
        venue: "Main Arena",
        category: "concert",
        ticketPrice: 99.5,
        seatsAvailable: 100,
      });
    });

    it("throws ConflictError if eventCode already exists", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(makeDbEvent());

      await expect(
        eventsService.createEvent({
          eventCode: "EVT-001",
          name: "Duplicate",
          venue: "Arena",
          category: "concert",
          dateTime: futureDate,
          ticketPrice: 50,
          seatsAvailable: 10,
        })
      ).rejects.toThrow(ConflictError);

      expect(mockedPrismaEvent.create).not.toHaveBeenCalled();
    });
  });

  describe("getUpcomingEvents", () => {
    it("queries events with dateTime greater than now ordered ascending", async () => {
      mockedPrismaEvent.findMany.mockResolvedValue([makeDbEvent()]);

      const events = await eventsService.getUpcomingEvents();

      expect(mockedPrismaEvent.findMany).toHaveBeenCalledWith({
        where: {
          dateTime: { gt: expect.any(Date) },
        },
        orderBy: { dateTime: "asc" },
      });
      expect(events).toHaveLength(1);
      expect(events[0].ticketPrice).toBe(99.5);
    });
  });

  describe("searchEvents", () => {
    it("builds case-insensitive text, date range, and price range filters", async () => {
      mockedPrismaEvent.findMany.mockResolvedValue([makeDbEvent()]);

      const startDate = new Date("2026-12-15T00:00:00.000Z");
      const endDate = new Date("2026-12-30T23:59:59.999Z");

      const results = await eventsService.searchEvents({
        name: "Rock",
        venue: "Arena",
        category: "Concert",
        startDate,
        endDate,
        minPrice: 20,
        maxPrice: 150,
      });

      expect(mockedPrismaEvent.findMany).toHaveBeenCalledWith({
        where: {
          name: { contains: "Rock", mode: "insensitive" },
          venue: { contains: "Arena", mode: "insensitive" },
          category: { equals: "concert", mode: "insensitive" },
          dateTime: { gte: startDate, lte: endDate },
          ticketPrice: { gte: 20, lte: 150 },
        },
        orderBy: { dateTime: "asc" },
      });
      expect(results).toHaveLength(1);
    });

    it("throws BadRequestError when minPrice exceeds maxPrice", async () => {
      await expect(
        eventsService.searchEvents({ minPrice: 200, maxPrice: 100 })
      ).rejects.toThrow(BadRequestError);
    });

    it("throws BadRequestError when startDate is after endDate", async () => {
      await expect(
        eventsService.searchEvents({
          startDate: new Date("2027-01-10T00:00:00.000Z"),
          endDate: new Date("2027-01-01T00:00:00.000Z"),
        })
      ).rejects.toThrow(BadRequestError);
    });
  });

  describe("updateEvent", () => {
    it("throws NotFoundError when event does not exist", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(null);

      await expect(
        eventsService.updateEvent("missing-id", { name: "Updated" })
      ).rejects.toThrow(NotFoundError);
    });

    it("throws ConflictError if updated eventCode belongs to a different event", async () => {
      mockedPrismaEvent.findUnique
        .mockResolvedValueOnce(makeDbEvent({ id: "evt-1", eventCode: "EVT-001" }))
        .mockResolvedValueOnce(makeDbEvent({ id: "evt-2", eventCode: "EVT-002" }));

      await expect(
        eventsService.updateEvent("evt-1", { eventCode: "EVT-002" })
      ).rejects.toThrow(ConflictError);

      expect(mockedPrismaEvent.update).not.toHaveBeenCalled();
    });

    it("allows updating an event while keeping its own eventCode", async () => {
      const existing = makeDbEvent({ id: "evt-1", eventCode: "EVT-001" });
      mockedPrismaEvent.findUnique.mockResolvedValueOnce(existing);
      mockedPrismaEvent.update.mockResolvedValue(
        makeDbEvent({ id: "evt-1", eventCode: "EVT-001", name: "Updated Concert" })
      );

      const updated = await eventsService.updateEvent("evt-1", {
        eventCode: "EVT-001",
        name: "Updated Concert",
      });

      expect(updated.name).toBe("Updated Concert");
      expect(mockedPrismaEvent.update).toHaveBeenCalledTimes(1);
    });
  });

  describe("deleteEvent", () => {
    it("throws NotFoundError when event does not exist", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(null);

      await expect(eventsService.deleteEvent("missing-id")).rejects.toThrow(NotFoundError);
      expect(mockedPrismaEvent.delete).not.toHaveBeenCalled();
    });

    it("deletes an existing event", async () => {
      mockedPrismaEvent.findUnique.mockResolvedValue(makeDbEvent());
      mockedPrismaEvent.delete.mockResolvedValue(makeDbEvent());

      await eventsService.deleteEvent("evt-1");

      expect(mockedPrismaEvent.delete).toHaveBeenCalledWith({ where: { id: "evt-1" } });
    });
  });
});
