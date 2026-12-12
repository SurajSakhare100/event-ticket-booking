import type { BookingItem } from "../types/booking";
import { apiRequest } from "./api";

export const bookingsService = {
  bookTickets(
    eventId: string,
    tickets: number
  ): Promise<{ booking: BookingItem; message: string }> {
    return apiRequest<{ booking: BookingItem; message: string }>(
      `/events/${eventId}/book`,
      {
        method: "POST",
        body: JSON.stringify({ tickets }),
      }
    );
  },

  getMyBookings(): Promise<{ bookings: BookingItem[] }> {
    return apiRequest<{ bookings: BookingItem[] }>("/bookings/me");
  },

  cancelBooking(
    bookingId: string
  ): Promise<{ booking: BookingItem; message: string }> {
    return apiRequest<{ booking: BookingItem; message: string }>(
      `/bookings/${bookingId}/cancel`,
      {
        method: "POST",
      }
    );
  },
};
