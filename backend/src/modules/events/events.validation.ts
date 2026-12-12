import { z } from "zod";

export const createEventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(2, "Event code must be at least 2 characters long")
    .max(50, "Event code must be at most 50 characters long"),
  name: z
    .string()
    .trim()
    .min(2, "Event name must be at least 2 characters long")
    .max(150, "Event name must be at most 150 characters long"),
  venue: z
    .string()
    .trim()
    .min(2, "Venue must be at least 2 characters long")
    .max(150, "Venue must be at most 150 characters long"),
  category: z
    .string()
    .trim()
    .min(2, "Category must be at least 2 characters long")
    .max(50, "Category must be at most 50 characters long"),
  dateTime: z.coerce.date({ message: "Valid event date and time is required" }),
  ticketPrice: z.coerce
    .number({ message: "Ticket price must be a valid number" })
    .min(0, "Ticket price cannot be negative"),
  seatsAvailable: z.coerce
    .number({ message: "Seats available must be a valid number" })
    .int("Seats available must be a whole number")
    .min(0, "Seats available cannot be negative"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const searchEventsQuerySchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0, "Minimum price cannot be negative").optional(),
  maxPrice: z.coerce.number().min(0, "Maximum price cannot be negative").optional(),
});

export const eventIdParamSchema = z.object({
  id: z.string().trim().min(1, "Event ID is required"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
