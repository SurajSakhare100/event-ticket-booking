import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { EventItem } from "../../types/event";
import { formatEventTime, isEventStarted, toDateKey } from "../../utils/formatters";

interface EventCalendarBoardProps {
  events: EventItem[];
  onSelectEvent: (event: EventItem) => void;
}

const CATEGORY_STYLE: Record<string, string> = {
  concert: "border-l-[#7C4DFF] bg-[#EDE9FE]/55 text-[#4C1D95]",
  conference: "border-l-emerald-500 bg-emerald-50 text-emerald-900",
  sports: "border-l-amber-500 bg-amber-50 text-amber-900",
  theatre: "border-l-sky-500 bg-sky-50 text-sky-900",
};

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function EventCalendarBoard({
  events,
  onSelectEvent,
}: EventCalendarBoardProps) {
  const [weekStart, setWeekStart] = useState<Date>(() => startOfDay(new Date()));

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const evt of events) {
      const key = toDateKey(new Date(evt.dateTime));
      const list = map.get(key) || [];
      list.push(evt);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const weekEnd = days[6];
  const rangeLabel = `${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(weekStart)} – ${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(weekEnd)}`;

  const todayKey = toDateKey(new Date());

  return (
    <section className="rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F3F5] pb-4">
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-[#9CA3AF]" />
          <h2 className="text-[15px] font-semibold text-[#111318]">Calendar</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekStart(startOfDay(new Date()))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E9EE] bg-white px-3 py-1.5 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F5F6F8]"
          >
            <CalendarIcon className="h-3.5 w-3.5 text-[#7C4DFF]" />
            <span>Today</span>
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E9EE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111318]">
            <span className="tabular-nums">{rangeLabel}</span>
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => setWeekStart((prev) => addDays(prev, -7))}
              className="rounded p-0.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111318]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next week"
              onClick={() => setWeekStart((prev) => addDays(prev, 7))}
              className="rounded p-0.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111318]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((day) => {
          const key = toDateKey(day);
          const dayEvents = eventsByDay.get(key) || [];
          const isToday = key === todayKey;
          const weekday = new Intl.DateTimeFormat("en-US", {
            weekday: "short",
          })
            .format(day)
            .toUpperCase();

          return (
            <div
              key={key}
              className={`flex min-h-36 flex-col rounded-xl border p-2.5 ${
                isToday
                  ? "border-[#7C4DFF]/40 bg-[#FAF8FF]"
                  : "border-[#F1F3F5] bg-[#FCFCFD]"
              }`}
            >
              <div className="mb-2 flex items-center justify-between border-b border-[#F1F3F5] pb-1.5">
                <span
                  className={`text-[11px] font-semibold tabular-nums ${
                    isToday ? "text-[#7C4DFF]" : "text-[#6B7280]"
                  }`}
                >
                  {day.getDate()} {weekday}
                </span>
                {dayEvents.length > 0 && (
                  <span className="rounded bg-[#111318] px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              {dayEvents.length === 0 ? (
                <div className="bg-hatch flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#E7E9EE]/80 text-[10px] text-[#9CA3AF]">
                  No events
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-1.5">
                  {dayEvents.map((evt) => {
                    const soldOut = evt.seatsAvailable <= 0;
                    const started = isEventStarted(evt.dateTime);
                    const disabled = soldOut || started;
                    const colorClass =
                      CATEGORY_STYLE[evt.category] ||
                      "border-l-[#111318] bg-[#F3F4F6] text-[#111318]";

                    return (
                      <button
                        key={evt.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelectEvent(evt)}
                        className={`flex w-full flex-1 flex-col justify-between rounded-lg border border-[#E7E9EE] border-l-4 px-2.5 py-2 text-left transition-all ${colorClass} ${
                          disabled
                            ? "cursor-not-allowed opacity-60"
                            : "hover:shadow-xs"
                        }`}
                      >
                        <p className="line-clamp-2 text-[11px] font-semibold leading-snug">
                          {evt.name}
                        </p>
                        <p className="mt-1 truncate text-[10px] opacity-80 tabular-nums">
                          {formatEventTime(evt.dateTime)} ·{" "}
                          {soldOut ? "Sold Out" : `${evt.seatsAvailable} left`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
