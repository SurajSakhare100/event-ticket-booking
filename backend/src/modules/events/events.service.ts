import { Event, Prisma } from "@prisma/client";
import { prisma } from "../../config/database";
import { BadRequestError, ConflictError, NotFoundError } from "../../utils/errors";
import {
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from "./events.validation";

export interface EventDTO {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
}

export function toEventDTO(event: Event): EventDTO {
  return {
    ...event,
    ticketPrice: Number(event.ticketPrice),
  };
}

export const eventsService = {
  /**
   * Creates a new event after verifying eventCode uniqueness.
   */
  async createEvent(input: CreateEventInput): Promise<EventDTO> {
    const eventCode = input.eventCode.trim();
    const existing = await prisma.event.findUnique({ where: { eventCode } });
    if (existing) {
      throw new ConflictError(`Event code '${eventCode}' already exists`);
    }

    const event = await prisma.event.create({
      data: {
        eventCode,
        name: input.name.trim(),
        venue: input.venue.trim(),
        category: input.category.trim().toLowerCase(),
        dateTime: input.dateTime,
        ticketPrice: input.ticketPrice,
        seatsAvailable: input.seatsAvailable,
      },
    });

    return toEventDTO(event);
  },

  /**
   * Returns all upcoming events ordered chronologically.
   */
  async getUpcomingEvents(): Promise<EventDTO[]> {
    const events = await prisma.event.findMany({
      where: {
        dateTime: { gt: new Date() },
      },
      orderBy: { dateTime: "asc" },
    });

    return events.map(toEventDTO);
  },

  /**
   * Searches events by name, venue, category, date range, and price range.
   */
  async searchEvents(query: SearchEventsQuery): Promise<EventDTO[]> {
    if (
      query.minPrice !== undefined &&
      query.maxPrice !== undefined &&
      query.minPrice > query.maxPrice
    ) {
      throw new BadRequestError("Minimum price cannot exceed maximum price");
    }

    if (query.startDate && query.endDate && query.startDate > query.endDate) {
      throw new BadRequestError("Start date cannot be after end date");
    }

    const where: Prisma.EventWhereInput = {};

    if (query.name) {
      where.name = { contains: query.name.trim(), mode: "insensitive" };
    }
    if (query.venue) {
      where.venue = { contains: query.venue.trim(), mode: "insensitive" };
    }
    if (query.category) {
      where.category = { equals: query.category.trim().toLowerCase(), mode: "insensitive" };
    }
    if (query.startDate || query.endDate) {
      where.dateTime = {
        ...(query.startDate ? { gte: query.startDate } : {}),
        ...(query.endDate ? { lte: query.endDate } : {}),
      };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { dateTime: "asc" },
    });

    return events.map(toEventDTO);
  },

  /**
   * Updates an event's details while enforcing unique eventCode across events.
   */
  async updateEvent(id: string, input: UpdateEventInput): Promise<EventDTO> {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    const trimmedCode = input.eventCode?.trim();
    if (trimmedCode && trimmedCode !== existing.eventCode) {
      const codeOwner = await prisma.event.findUnique({
        where: { eventCode: trimmedCode },
      });
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError(`Event code '${trimmedCode}' already exists`);
      }
    }

    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(trimmedCode !== undefined ? { eventCode: trimmedCode } : {}),
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.venue !== undefined ? { venue: input.venue.trim() } : {}),
        ...(input.category !== undefined
          ? { category: input.category.trim().toLowerCase() }
          : {}),
        ...(input.dateTime !== undefined ? { dateTime: input.dateTime } : {}),
        ...(input.ticketPrice !== undefined ? { ticketPrice: input.ticketPrice } : {}),
        ...(input.seatsAvailable !== undefined
          ? { seatsAvailable: input.seatsAvailable }
          : {}),
      },
    });

    return toEventDTO(updated);
  },

  /**
   * Deletes an existing event by ID.
   */
  async deleteEvent(id: string): Promise<void> {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    await prisma.event.delete({ where: { id } });
  },
};
