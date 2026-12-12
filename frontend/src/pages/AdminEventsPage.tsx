import { Armchair, Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AddSeatsModal } from "../components/events/AddSeatsModal";
import { EventFormModal } from "../components/events/EventFormModal";
import { Alert } from "../components/ui/Alert";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useToast } from "../hooks/useToast";
import { ApiError } from "../services/api";
import { eventsService } from "../services/events.service";
import type { EventItem } from "../types/event";
import { formatCurrency, formatDateTimeFull } from "../utils/formatters";

export function AdminEventsPage() {
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const reloadEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await eventsService.search({});
      setEvents(res.events);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load events."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    eventsService
      .search({})
      .then((res) => {
        if (!cancelled) {
          setEvents(res.events);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load events."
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
    const handleReload = () => void reloadEvents();
    window.addEventListener("eventshift:reload", handleReload);
    return () => window.removeEventListener("eventshift:reload", handleReload);
  }, [reloadEvents]);

  const handleSaved = (saved: EventItem, isEdit: boolean) => {
    setError(null);
    if (isEdit) {
      setEvents((prev) => prev.map((e) => (e.id === saved.id ? saved : e)));
      toast.success("Event updated", `"${saved.name}" changes saved.`);
    } else {
      setEvents((prev) => [...prev, saved]);
      toast.success("Event created", `"${saved.name}" is now live.`);
    }
  };

  const handleSeatsAdded = (updated: EventItem) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    toast.success(
      "Seats added",
      `"${updated.name}" now has ${updated.seatsAvailable} seats available.`
    );
  };

  const handleDelete = async (eventId: string) => {
    setError(null);
    try {
      await eventsService.remove(eventId);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      setConfirmDeleteId(null);
      toast.success("Event deleted", "Removed event from inventory.");
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to delete event.";
      setError(msg);
      toast.error("Delete failed", msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs">
        <div>
          <h2 className="text-base font-semibold text-[#111318]">
            Admin Event Management
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Create new events, update details, add seat capacity, or remove events.
          </p>
        </div>

        <Button
          type="button"
          variant="violet"
          onClick={() => {
            setEditingEvent(null);
            setFormModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      </div>

      {error && <Alert tone="error" message={error} />}

      <div className="overflow-hidden rounded-2xl border border-[#E7E9EE] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#F1F3F5] bg-[#F8F9FB] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
              <tr>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Seats</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F5]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#6B7280]">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#6B7280]">
                    No events created yet. Click &ldquo;Add Event&rdquo; to publish one.
                  </td>
                </tr>
              ) : (
                events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-[#FCFCFD]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#111318]">{evt.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#6B7280]">
                        <span className="font-medium text-[#4B5563]">
                          {evt.eventCode}
                        </span>{" "}
                        · {evt.venue}
                      </p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Badge tone="violet">{evt.category}</Badge>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-[#4B5563] tabular-nums">
                      {formatDateTimeFull(evt.dateTime)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap font-semibold text-[#111318] tabular-nums">
                      {formatCurrency(evt.ticketPrice)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-block rounded-md bg-[#111318] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                        {evt.seatsAvailable}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setSeatsEvent(evt)}
                        >
                          <Armchair className="h-3.5 w-3.5 text-[#7C4DFF]" />
                          Add Seats
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingEvent(evt);
                            setFormModalOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>

                        {confirmDeleteId === evt.id ? (
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              No
                            </Button>
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              onClick={() => void handleDelete(evt.id)}
                            >
                              Confirm
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(evt.id)}
                            aria-label={`Delete ${evt.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EventFormModal
        key={editingEvent?.id ?? (formModalOpen ? "new" : "closed")}
        isOpen={formModalOpen}
        editingEvent={editingEvent}
        onClose={() => {
          setFormModalOpen(false);
          setEditingEvent(null);
        }}
        onSaved={handleSaved}
      />

      <AddSeatsModal
        key={seatsEvent?.id ?? "closed"}
        event={seatsEvent}
        onClose={() => setSeatsEvent(null)}
        onSeatsAdded={handleSeatsAdded}
      />
    </div>
  );
}
