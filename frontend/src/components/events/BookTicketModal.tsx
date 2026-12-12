import { Minus, Plus, Ticket } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../../services/api";
import { bookingsService } from "../../services/bookings.service";
import type { EventItem } from "../../types/event";
import { formatCurrency, formatDateTimeFull } from "../../utils/formatters";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

interface BookTicketModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBooked: (eventId: string, ticketsBooked: number) => void;
}

export function BookTicketModal({
  event,
  onClose,
  onBooked,
}: BookTicketModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!event) return null;

  const maxSeats = Math.max(1, event.seatsAvailable);
  const clampedTickets = Math.min(Math.max(1, tickets), maxSeats);
  const totalPrice = Number((event.ticketPrice * clampedTickets).toFixed(2));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await bookingsService.bookTickets(event.id, clampedTickets);
      onBooked(event.id, clampedTickets);
      setTickets(1);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to complete booking."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title={`Book Tickets · ${event.eventCode}`}
      subtitle={`${event.name} — ${formatDateTimeFull(event.dateTime)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert tone="error" message={error} />}

        <div className="rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] p-4">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Venue</span>
            <span className="font-medium text-[#111318]">{event.venue}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-[#6B7280]">
            <span>Seats Available</span>
            <span className="rounded-md bg-[#111318] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
              {event.seatsAvailable}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#E7E9EE] px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-[#111318]">
              Number of Tickets
            </p>
            <p className="text-[11px] text-[#6B7280]">
              {formatCurrency(event.ticketPrice)} per ticket
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease tickets"
              disabled={clampedTickets <= 1}
              onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E9EE] bg-white text-[#111318] hover:bg-[#F3F4F6] disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min={1}
              max={maxSeats}
              value={clampedTickets}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setTickets(Number.isNaN(parsed) ? 1 : parsed);
              }}
              className="w-14 rounded-lg border border-[#E7E9EE] bg-[#F8F9FB] py-1 text-center text-sm font-semibold text-[#111318] tabular-nums focus:border-[#7C4DFF] focus:outline-none"
            />
            <button
              type="button"
              aria-label="Increase tickets"
              disabled={clampedTickets >= maxSeats}
              onClick={() =>
                setTickets((prev) => Math.min(maxSeats, prev + 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E9EE] bg-white text-[#111318] hover:bg-[#F3F4F6] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-[#EDE9FE]/55 px-4 py-3">
          <span className="text-xs font-semibold text-[#5B21B6]">
            Total Amount
          </span>
          <span className="text-lg font-bold text-[#5B21B6] tabular-nums">
            {formatCurrency(totalPrice)}
          </span>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="violet" isLoading={isSubmitting}>
            <Ticket className="h-4 w-4" />
            Confirm Booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
