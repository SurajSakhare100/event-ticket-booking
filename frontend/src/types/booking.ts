import type { EventItem } from "./event";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  updatedAt: string;
  event: EventItem;
}
