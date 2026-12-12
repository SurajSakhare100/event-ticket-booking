import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { toDateKey } from "../../utils/formatters";

interface CalendarProps {
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
  highlightedDateKeys?: Set<string>;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function Calendar({
  selectedDate,
  onSelectDate,
  highlightedDateKeys,
}: CalendarProps) {
  const initialMonth = selectedDate || new Date();
  const [viewMonth, setViewMonth] = useState(
    () => new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1)
  );

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const todayKey = toDateKey(new Date());
  const selectedKey = selectedDate ? toDateKey(selectedDate) : null;

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(viewMonth);

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDayOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }

  return (
    <div className="w-64 select-none">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          className="rounded-lg border border-[#E7E9EE] p-1 text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111318]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <span className="text-xs font-semibold text-[#111318]">
          {monthLabel}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          className="rounded-lg border border-[#E7E9EE] p-1 text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111318]"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-[#8A92A0]">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-8" />;
          }

          const key = toDateKey(cell);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const hasDot = highlightedDateKeys?.has(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(cell)}
              className={`relative flex h-8 w-full flex-col items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors ${
                isSelected
                  ? "bg-[#111318] font-semibold text-white"
                  : isToday
                    ? "border border-[#7C4DFF]/50 bg-[#EDE9FE]/50 text-[#5B21B6]"
                    : "text-[#374151] hover:bg-[#F3F4F6]"
              }`}
            >
              <span>{cell.getDate()}</span>
              {hasDot && (
                <span
                  className={`absolute bottom-0.5 h-1 w-1 rounded-full ${
                    isSelected ? "bg-[#A78BFA]" : "bg-[#7C4DFF]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
