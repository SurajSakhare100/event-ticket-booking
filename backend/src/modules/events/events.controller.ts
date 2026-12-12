import { Request, Response } from "express";
import { eventsService } from "./events.service";
import {
  createEventSchema,
  eventIdParamSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from "./events.validation";

export async function createEventController(req: Request, res: Response): Promise<void> {
  const input = createEventSchema.parse(req.body);
  const event = await eventsService.createEvent(input);
  res.status(201).json({
    message: "Event created successfully",
    event,
  });
}

export async function getUpcomingEventsController(
  _req: Request,
  res: Response
): Promise<void> {
  const events = await eventsService.getUpcomingEvents();
  res.status(200).json({ events });
}

export async function searchEventsController(req: Request, res: Response): Promise<void> {
  const query = searchEventsQuerySchema.parse(req.query);
  const events = await eventsService.searchEvents(query);
  res.status(200).json({ events });
}

export async function updateEventController(req: Request, res: Response): Promise<void> {
  const { id } = eventIdParamSchema.parse(req.params);
  const input = updateEventSchema.parse(req.body);
  const event = await eventsService.updateEvent(id, input);
  res.status(200).json({
    message: "Event updated successfully",
    event,
  });
}

export async function deleteEventController(req: Request, res: Response): Promise<void> {
  const { id } = eventIdParamSchema.parse(req.params);
  await eventsService.deleteEvent(id);
  res.status(200).json({
    message: "Event deleted successfully",
  });
}
