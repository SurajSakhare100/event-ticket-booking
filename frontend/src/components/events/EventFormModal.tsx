import { useState, type FormEvent } from "react";
import { ApiError } from "../../services/api";
import { eventsService } from "../../services/events.service";
import type { EventFormPayload, EventItem } from "../../types/event";
import { toDateTimeLocalValue } from "../../utils/formatters";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { DateTimePicker } from "../ui/DateTimePicker";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { Select } from "../ui/Select";

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: EventItem | null;
  onClose: () => void;
  onSaved: (event: EventItem, isEdit: boolean) => void;
}

const CATEGORY_OPTIONS = [
  { label: "Concert", value: "concert" },
  { label: "Conference", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
  { label: "Other", value: "other" },
];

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
    if (!dateTime) {
      setError("Please select an event date and time.");
      return;
    }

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

          <Select
            id="event-category"
            label="Category"
            value={category}
            onChange={setCategory}
            options={CATEGORY_OPTIONS}
          />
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
            <DateTimePicker
              id="event-datetime"
              label="Date & Time"
              value={dateTime}
              onChange={setDateTime}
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
