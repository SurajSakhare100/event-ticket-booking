import { Calendar, Clock, MapPin, Ticket, XCircle } from "lucide-react";
import { useState } from "react";
import type { BookingItem } from "../../types/booking";
import {
  formatCurrency,
  formatDateTimeFull,
  isEventStarted,
} from "../../utils/formatters";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface BookingCardProps {
  booking: BookingItem;
  onCancel: (bookingId: string) => Promise<void>;
}

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const started = isEventStarted(booking.event.dateTime);
  const isConfirmed = booking.status === "CONFIRMED";
  const canCancel = isConfirmed && !started;

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    try {
      await onCancel(booking.id);
      setConfirming(false);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <article
      className={`rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs transition-all ${
        !isConfirmed ? "opacity-85" : ""
      }`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={isConfirmed ? "emerald" : "rose"}>
              {booking.status.toLowerCase()}
            </Badge>
            <Badge tone="violet">{booking.event.category}</Badge>
            <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280] tabular-nums">
              {booking.event.eventCode}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[#111318]">
            {booking.event.name}
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#9CA3AF]" />
              {booking.event.venue}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#9CA3AF]" />
              Event: {formatDateTimeFull(booking.event.dateTime)}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#9CA3AF]" />
              Booked: {formatDateTimeFull(booking.bookedAt)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="text-right">
            <p className="text-xs text-[#6B7280] tabular-nums">
              <Ticket className="mr-1 inline h-3.5 w-3.5 text-[#7C4DFF]" />
              {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
            </p>
            <p className="text-lg font-bold text-[#111318] tabular-nums">
              {formatCurrency(booking.totalPrice)}
            </p>
          </div>

          {canCancel && !confirming && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setConfirming(true)}
            >
              <XCircle className="h-3.5 w-3.5 text-rose-600" />
              Cancel Booking
            </Button>
          )}

          {canCancel && confirming && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setConfirming(false)}
                disabled={isCancelling}
              >
                Keep
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                isLoading={isCancelling}
                onClick={() => void handleConfirmCancel()}
              >
                Confirm Cancel
              </Button>
            </div>
          )}

          {isConfirmed && started && (
            <span className="rounded-lg bg-[#F3F4F6] px-2.5 py-1 text-[11px] font-medium text-[#6B7280]">
              Event already started
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
