import { PlusCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../../services/api";
import { eventsService } from "../../services/events.service";
import type { EventItem } from "../../types/event";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";

interface AddSeatsModalProps {
  event: EventItem | null;
  onClose: () => void;
  onSeatsAdded: (updatedEvent: EventItem) => void;
}

export function AddSeatsModal({
  event,
  onClose,
  onSeatsAdded,
}: AddSeatsModalProps) {
  const [seats, setSeats] = useState("25");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!event) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await eventsService.addSeats(event.id, Number(seats));
      onSeatsAdded(res.event);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to add seats.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title={`Add Seats · ${event.eventCode}`}
      subtitle={`${event.name} (currently ${event.seatsAvailable} seats available)`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert tone="error" message={error} />}

        <Input
          id="add-seats-count"
          label="Additional Seats to Add"
          type="number"
          min="1"
          step="1"
          required
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            <PlusCircle className="h-4 w-4" />
            Add Seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
