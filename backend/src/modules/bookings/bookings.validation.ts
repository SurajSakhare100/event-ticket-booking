import { z } from "zod";

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ message: "Tickets must be a whole number" })
    .int("Number of tickets must be a whole number")
    .min(1, "You must book at least 1 ticket"),
});

export const addSeatsSchema = z.object({
  seats: z
    .number({ message: "Seats must be a whole number" })
    .int("Seats to add must be a whole number")
    .min(1, "Must add at least 1 seat"),
});

export const resourceIdParamSchema = z.object({
  id: z.string().trim().min(1, "Resource ID is required"),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
