import type { EventFormPayload, EventItem, EventSearchFilters } from "../types/event";
import { apiRequest } from "./api";

export const eventsService = {
  getUpcoming(): Promise<{ events: EventItem[] }> {
    return apiRequest<{ events: EventItem[] }>("/events");
  },

  search(filters: EventSearchFilters): Promise<{ events: EventItem[] }> {
    const params = new URLSearchParams();
    if (filters.name?.trim()) params.set("name", filters.name.trim());
    if (filters.venue?.trim()) params.set("venue", filters.venue.trim());
    if (filters.category?.trim()) params.set("category", filters.category.trim());
    if (filters.startDate) {
      params.set("startDate", new Date(filters.startDate).toISOString());
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      params.set("endDate", end.toISOString());
    }
    if (filters.minPrice !== undefined && filters.minPrice !== "") {
      params.set("minPrice", filters.minPrice);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== "") {
      params.set("maxPrice", filters.maxPrice);
    }

    const qs = params.toString();
    return apiRequest<{ events: EventItem[] }>(
      qs ? `/events/search?${qs}` : "/events"
    );
  },

  create(payload: EventFormPayload): Promise<{ event: EventItem; message: string }> {
    return apiRequest<{ event: EventItem; message: string }>("/events", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(
    id: string,
    payload: Partial<EventFormPayload>
  ): Promise<{ event: EventItem; message: string }> {
    return apiRequest<{ event: EventItem; message: string }>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  remove(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/events/${id}`, {
      method: "DELETE",
    });
  },

  addSeats(
    id: string,
    seats: number
  ): Promise<{ event: EventItem; message: string }> {
    return apiRequest<{ event: EventItem; message: string }>(
      `/events/${id}/add-seats`,
      {
        method: "POST",
        body: JSON.stringify({ seats }),
      }
    );
  },
};
