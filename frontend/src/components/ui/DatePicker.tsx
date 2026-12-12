import { CalendarDays, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toDateKey } from "../../utils/formatters";
import { Calendar } from "./Calendar";

interface DatePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

export function DatePicker({
  value = "",
  onChange,
  placeholder = "Select date",
  ariaLabel = "Pick a date",
}: DatePickerProps) {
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

  const parsedDate = value ? new Date(`${value}T00:00:00`) : null;
  const formatted = parsedDate
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(parsedDate)
    : "";

  return (
    <div ref={containerRef} className="relative inline-block">
      <div
        className={`flex items-center gap-2 rounded-xl border bg-[#F8F9FB] px-3 py-1.5 text-xs transition-colors ${
          isOpen
            ? "border-[#7C4DFF] bg-white ring-2 ring-[#7C4DFF]/15"
            : "border-[#E7E9EE] hover:border-[#D1D5DB]"
        }`}
      >
        <button
          type="button"
          aria-label={ariaLabel}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 whitespace-nowrap text-left"
        >
          <CalendarDays className="h-3.5 w-3.5 text-[#7C4DFF]" />
          <span className={formatted ? "text-[#111318] font-medium" : "text-[#9CA3AF]"}>
            {formatted || placeholder}
          </span>
        </button>

        {value && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
            className="rounded p-0.5 text-[#9CA3AF] hover:bg-[#E7E9EE] hover:text-[#111318]"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 z-40 mt-2 rounded-2xl border border-[#E7E9EE] bg-white p-3.5 shadow-xl">
          <Calendar
            selectedDate={parsedDate}
            onSelectDate={(date) => {
              onChange(toDateKey(date));
              setIsOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
