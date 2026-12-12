import { useState, type FormEvent } from "react";
import { ApiError } from "../../services/api";
import { eventsService } from "../../services/events.service";
import type { EventFormPayload, EventItem } from "../../types/event";
import { toDateTimeLocalValue } from "../../utils/formatters";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: EventItem | null;
  onClose: () => void;
  onSaved: (event: EventItem, isEdit: boolean) => void;
}

export function EventFormModal({
  isOpen,
  editingEvent,
  onClose,
  onSaved,
}: EventFormModalProps) {
  const isEdit = Boolean(editingEvent);

  const [eventCode, setEventCode] = useState(editingEvent?.eventCode || "");
  const [name, setName] = useState(editingEvent?.name || "");
  const [venue, setVenue] = useState(editingEvent?.venue || "");
  const [category, setCategory] = useState(editingEvent?.category || "concert");
  const [dateTime, setDateTime] = useState(
    editingEvent ? toDateTimeLocalValue(editingEvent.dateTime) : ""
  );
  const [ticketPrice, setTicketPrice] = useState(
    editingEvent ? String(editingEvent.ticketPrice) : ""
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    editingEvent ? String(editingEvent.seatsAvailable) : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload: EventFormPayload = {
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim().toLowerCase(),
      dateTime: new Date(dateTime).toISOString(),
      ticketPrice: Number(ticketPrice),
      seatsAvailable: Number(seatsAvailable),
    };

    try {
      const res = editingEvent
        ? await eventsService.update(editingEvent.id, payload)
        : await eventsService.create(payload);
      onSaved(res.event, isEdit);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save event details."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Event · ${editingEvent?.eventCode}` : "Create New Event"}
      subtitle="Provide event details, schedule, pricing, and initial seat capacity."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert tone="error" message={error} />}

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            id="event-code"
            label="Event Code"
            required
            placeholder="EVT-CON-005"
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="event-category"
              className="block text-xs font-medium text-[#4B5563]"
            >
              Category
            </label>
            <select
              id="event-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111318] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <Input
          id="event-name"
          label="Event Name"
          required
          placeholder="Neon Nights Festival"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          id="event-venue"
          label="Venue"
          required
          placeholder="Grand Auditorium, Bengaluru"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <Input
              id="event-datetime"
              label="Date & Time"
              type="datetime-local"
              required
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
            />
          </div>

          <Input
            id="event-price"
            label="Ticket Price (₹)"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="999"
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value)}
          />

          <div className="sm:col-span-2">
            <Input
              id="event-seats"
              label="Seats Available"
              type="number"
              min="0"
              step="1"
              required
              placeholder="150"
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="violet" isLoading={isSubmitting}>
            {isEdit ? "Save Changes" : "Create Event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
