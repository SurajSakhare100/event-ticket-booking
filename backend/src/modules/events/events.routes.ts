import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth.middleware";
import {
  createEventController,
  deleteEventController,
  getUpcomingEventsController,
  searchEventsController,
  updateEventController,
} from "./events.controller";

export const eventsRouter = Router();

eventsRouter.use(authenticate);

// Register /search before /:id so "search" is never matched as an event ID
eventsRouter.get("/search", searchEventsController);
eventsRouter.get("/", getUpcomingEventsController);

eventsRouter.post("/", requireRole(Role.ADMIN), createEventController);
eventsRouter.put("/:id", requireRole(Role.ADMIN), updateEventController);
eventsRouter.delete("/:id", requireRole(Role.ADMIN), deleteEventController);
