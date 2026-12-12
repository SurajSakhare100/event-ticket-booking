import { Calendar, MapPin, Ticket } from "lucide-react";
import type { EventItem } from "../../types/event";
import {
  formatCurrency,
  formatDateTimeFull,
  isEventStarted,
} from "../../utils/formatters";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const started = isEventStarted(event.dateTime);
  const soldOut = event.seatsAvailable <= 0;
  const isDisabled = started || soldOut;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs transition-all hover:border-[#D5D9E2] hover:shadow-sm">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Badge tone="violet">{event.category}</Badge>
            <span className="whitespace-nowrap rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280] tabular-nums">
              {event.eventCode}
            </span>
          </div>

          {started ? (
            <Badge tone="amber">Started</Badge>
          ) : soldOut ? (
            <Badge tone="rose">Sold Out</Badge>
          ) : (
            <Badge tone="emerald">{event.seatsAvailable} seats</Badge>
          )}
        </div>

        <div>
          <h3 className="text-base font-semibold leading-snug text-[#111318]">
            {event.name}
          </h3>
        </div>

        <div className="space-y-1.5 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" strokeWidth={1.75} />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" strokeWidth={1.75} />
            <span className="tabular-nums">{formatDateTimeFull(event.dateTime)}</span>
          </div>
        </div>
      </div>

      <div
        className={`mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#F1F3F5] px-3.5 py-2.5 ${
          isDisabled ? "bg-hatch" : "bg-[#F8F9FB]"
        }`}
      >
        <div>
          <p className="text-[11px] font-medium text-[#8A92A0]">Ticket Price</p>
          <p className="text-base font-bold text-[#111318] tabular-nums">
            {formatCurrency(event.ticketPrice)}
          </p>
        </div>

        <Button
          type="button"
          variant={isDisabled ? "secondary" : "primary"}
          size="sm"
          disabled={isDisabled}
          onClick={() => onBookClick(event)}
        >
          <Ticket className="h-3.5 w-3.5" />
          {started ? "Event Started" : soldOut ? "Sold Out" : "Book"}
        </Button>
      </div>
    </article>
  );
}
