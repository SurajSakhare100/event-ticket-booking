import { CalendarDays, Clock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toDateKey } from "../../utils/formatters";
import { Calendar } from "./Calendar";

interface DateTimePickerProps {
  id?: string;
  label?: string;
  value: string; // YYYY-MM-DDTHH:mm
  onChange: (value: string) => void;
}

const TIME_SLOTS = [
  "09:00",
  "10:00",
  "12:00",
  "14:00",
  "16:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export function DateTimePicker({
  id,
  label,
  value,
  onChange,
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const [datePart, timePart] = value ? value.split("T") : ["", "19:00"];
  const selectedDate = datePart ? new Date(`${datePart}T00:00:00`) : null;
  const activeTime = timePart || "19:00";

  const displayLabel = selectedDate
    ? `${new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(selectedDate)} · ${formatTime12h(activeTime)}`
    : "Select date & time";

  const handleDatePick = (date: Date) => {
    onChange(`${toDateKey(date)}T${activeTime}`);
  };

  const handleTimePick = (slot: string) => {
    const baseKey = datePart || toDateKey(new Date());
    onChange(`${baseKey}T${slot}`);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-[#4B5563]"
        >
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-[#F8F9FB] px-3.5 py-2.5 text-left text-sm transition-colors ${
          isOpen
            ? "border-[#7C4DFF] bg-white ring-2 ring-[#7C4DFF]/15"
            : "border-[#E7E9EE] hover:border-[#D1D5DB]"
        }`}
      >
        <span className={selectedDate ? "text-[#111318]" : "text-[#9CA3AF]"}>
          {displayLabel}
        </span>
        <CalendarDays className="h-4 w-4 text-[#7C4DFF]" />
      </button>

      {isOpen && (
        <div className="absolute left-0 z-50 mt-2 flex flex-col gap-4 rounded-2xl border border-[#E7E9EE] bg-white p-4 shadow-xl sm:flex-row">
          <Calendar
            selectedDate={selectedDate}
            onSelectDate={handleDatePick}
          />

          <div className="border-t border-[#F1F3F5] pt-3 sm:w-32 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#6B7280]">
              <Clock className="h-3.5 w-3.5 text-[#7C4DFF]" />
              <span>Start Time</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-1">
              {TIME_SLOTS.map((slot) => {
                const active = activeTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => handleTimePick(slot)}
                    className={`rounded-lg px-2 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? "bg-[#111318] text-white"
                        : "bg-[#F8F9FB] text-[#374151] hover:bg-[#EDE9FE] hover:text-[#5B21B6]"
                    }`}
                  >
                    {formatTime12h(slot)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
