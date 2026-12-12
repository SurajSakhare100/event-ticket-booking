import { CalendarDays, TicketX } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookingCard } from "../components/bookings/BookingCard";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { useToast } from "../hooks/useToast";
import { ApiError } from "../services/api";
import { bookingsService } from "../services/bookings.service";
import type { BookingItem, BookingStatus } from "../types/booking";
import { formatCurrency } from "../utils/formatters";

type FilterStatus = "ALL" | BookingStatus;

export function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reloadBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await bookingsService.getMyBookings();
      setBookings(res.bookings);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load your bookings."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    bookingsService
      .getMyBookings()
      .then((res) => {
        if (!cancelled) {
          setBookings(res.bookings);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load your bookings."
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
  }, []);

  useEffect(() => {
    const handleReload = () => void reloadBookings();
    window.addEventListener("eventshift:reload", handleReload);
    return () => window.removeEventListener("eventshift:reload", handleReload);
  }, [reloadBookings]);

  const handleCancelBooking = async (bookingId: string) => {
    setError(null);
    try {
      const res = await bookingsService.cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? res.booking : item))
      );
      toast.success(
        "Booking cancelled",
        "Your seats were returned to event availability."
      );
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to cancel booking.";
      setError(msg);
      toast.error("Cancellation failed", msg);
    }
  };

  const filteredBookings = useMemo(() => {
    if (statusFilter === "ALL") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs">
          <p className="text-xs font-medium text-[#6B7280]">Active Bookings</p>
          <p className="mt-1.5 text-2xl font-bold text-[#111318] tabular-nums">
            {confirmedBookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs">
          <p className="text-xs font-medium text-[#6B7280]">Confirmed Tickets</p>
          <p className="mt-1.5 text-2xl font-bold text-[#7C4DFF] tabular-nums">
            {totalTickets}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs">
          <p className="text-xs font-medium text-[#6B7280]">Total Active Spend</p>
          <p className="mt-1.5 text-2xl font-bold text-[#111318] tabular-nums">
            {formatCurrency(totalSpent)}
          </p>
        </div>
      </section>

      {error && <Alert tone="error" message={error} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-[#7C4DFF]" />
          <h2 className="text-base font-semibold text-[#111318]">
            My Bookings
          </h2>
          <span className="rounded-md bg-[#111318] px-2 py-0.5 text-xs font-semibold text-white tabular-nums">
            {filteredBookings.length}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[#E7E9EE] bg-white p-1">
          {(["ALL", "CONFIRMED", "CANCELLED"] as const).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors ${
                  active
                    ? "bg-[#111318] text-white"
                    : "text-[#6B7280] hover:text-[#111318]"
                }`}
              >
                {tab.toLowerCase()}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-[#E7E9EE] bg-white"
            />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7E9EE] bg-white px-6 py-14 text-center">
          <TicketX className="h-9 w-9 text-[#9CA3AF]" strokeWidth={1.5} />
          <h3 className="mt-3 text-sm font-semibold text-[#111318]">
            No bookings found
          </h3>
          <p className="mt-1 text-xs text-[#6B7280]">
            Browse upcoming events to reserve your seats.
          </p>
          <Link to="/" className="mt-4">
            <Button type="button" variant="primary" size="sm">
              Explore Upcoming Events
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancelBooking}
            />
          ))}
        </div>
      )}
    </div>
  );
}
