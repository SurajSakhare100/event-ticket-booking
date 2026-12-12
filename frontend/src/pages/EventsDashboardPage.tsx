import { CalendarX2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AvailabilityWidget } from "../components/events/AvailabilityWidget";
import { BookTicketModal } from "../components/events/BookTicketModal";
import { EventCard } from "../components/events/EventCard";
import { EventFilters } from "../components/events/EventFilters";
import { Alert } from "../components/ui/Alert";
import { ApiError } from "../services/api";
import { eventsService } from "../services/events.service";
import type { EventItem, EventSearchFilters } from "../types/event";

export function EventsDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryKey = searchParams.toString();
  const [lastQueryKey, setLastQueryKey] = useState(queryKey);

  const [filters, setFilters] = useState<EventSearchFilters>(() => ({
    name: searchParams.get("name") || "",
    category: searchParams.get("category") || "",
  }));

  if (queryKey !== lastQueryKey) {
    setLastQueryKey(queryKey);
    setFilters((prev) => ({
      ...prev,
      name: searchParams.get("name") || "",
      category: searchParams.get("category") || "",
    }));
  }

  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async (activeFilters: EventSearchFilters) => {
    setIsLoading(true);
    setError(null);

    try {
      const hasAnyFilter = Object.values(activeFilters).some(
        (v) => v !== undefined && v !== ""
      );
      const data = hasAnyFilter
        ? await eventsService.search(activeFilters)
        : await eventsService.getUpcoming();
      setEvents(data.events);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load upcoming events."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch events when URL query params change (e.g., from Sidebar quick search or category shortcuts)
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(queryKey);
    const activeFilters: EventSearchFilters = {
      name: params.get("name") || "",
      category: params.get("category") || "",
    };

    const hasAnyFilter = Object.values(activeFilters).some(
      (v) => v !== undefined && v !== ""
    );
    const request = hasAnyFilter
      ? eventsService.search(activeFilters)
      : eventsService.getUpcoming();

    request
      .then((data) => {
        if (!cancelled) {
          setEvents(data.events);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load upcoming events."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey]);

  const handleCategoryTab = (category: string) => {
    const next = { ...filters, category };
    setFilters(next);
    if (category) {
      setSearchParams({ category });
    } else {
      setSearchParams({});
    }
    void loadEvents(next);
  };

  const handleReset = () => {
    const empty: EventSearchFilters = {};
    setFilters(empty);
    setSearchParams({});
    void loadEvents(empty);
  };

  const handleBooked = (eventId: string, ticketsBooked: number) => {
    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId
          ? { ...evt, seatsAvailable: Math.max(0, evt.seatsAvailable - ticketsBooked) }
          : evt
      )
    );
    setSuccessMsg(
      `Booked ${ticketsBooked} ticket${ticketsBooked > 1 ? "s" : ""} successfully!`
    );
  };

  return (
    <div className="space-y-6">
      {error && <Alert tone="error" message={error} />}
      {successMsg && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
          <span>{successMsg}</span>
          <Link
            to="/bookings"
            className="font-semibold underline hover:text-emerald-900"
          >
            View in My Bookings →
          </Link>
        </div>
      )}

      <AvailabilityWidget
        events={events}
        selectedCategory={filters.category || ""}
        onSelectCategory={handleCategoryTab}
      />

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onSearch={() => void loadEvents(filters)}
        onReset={handleReset}
        isLoading={isLoading}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#111318]">
            Upcoming Events
          </h2>
          <span className="rounded-md bg-[#111318] px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums">
            {events.length}
          </span>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-2xl border border-[#E7E9EE] bg-white p-5"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7E9EE] bg-white px-6 py-14 text-center">
            <CalendarX2 className="h-9 w-9 text-[#9CA3AF]" strokeWidth={1.5} />
            <h3 className="mt-3 text-sm font-semibold text-[#111318]">
              No matching events found
            </h3>
            <p className="mt-1 text-xs text-[#6B7280]">
              Try adjusting your search keywords, date range, or price filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBookClick={(evt) => {
                  setSuccessMsg(null);
                  setBookingEvent(evt);
                }}
              />
            ))}
          </div>
        )}
      </section>

      <BookTicketModal
        key={bookingEvent?.id ?? "closed"}
        event={bookingEvent}
        onClose={() => setBookingEvent(null)}
        onBooked={handleBooked}
      />
    </div>
  );
}
