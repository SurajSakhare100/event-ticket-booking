import { GripVertical } from "lucide-react";
import type { EventItem } from "../../types/event";
import { formatCurrency } from "../../utils/formatters";

interface AvailabilityWidgetProps {
  events: EventItem[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CATEGORY_TABS = [
  { label: "All", value: "" },
  { label: "Concert", value: "concert" },
  { label: "Conference", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
];

export function AvailabilityWidget({
  events,
  selectedCategory,
  onSelectCategory,
}: AvailabilityWidgetProps) {
  const totalSeats = events.reduce((sum, evt) => sum + evt.seatsAvailable, 0);
  const avgPrice =
    events.length > 0
      ? events.reduce((sum, evt) => sum + evt.ticketPrice, 0) / events.length
      : 0;

  const displayedBars = events.slice(0, 7);
  const maxSeats = Math.max(...displayedBars.map((e) => e.seatsAvailable), 1);

  return (
    <section className="grid gap-5 lg:grid-cols-3">
      {/* Seat Availability Bar Card (styled after Training Participation chart) */}
      <div className="rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-[#9CA3AF]" />
            <h2 className="text-[15px] font-semibold text-[#111318]">
              Seat Availability Overview
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E7E9EE] bg-white p-1">
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategory === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => onSelectCategory(tab.value)}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#111318] text-white"
                      : "text-[#6B7280] hover:text-[#111318]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {displayedBars.length === 0 ? (
          <div className="bg-hatch mt-5 flex h-40 items-center justify-center rounded-xl border border-dashed border-[#E7E9EE] text-xs text-[#6B7280]">
            No matching events to chart
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-7 items-end gap-3 border-b border-[#F1F3F5] px-2 pb-2">
            {displayedBars.map((evt, index) => {
              const pct = Math.max(14, Math.round((evt.seatsAvailable / maxSeats) * 100));
              const isHighlighted = index === 0 || evt.seatsAvailable === maxSeats;
              return (
                <div key={evt.id} className="flex flex-col items-center gap-2">
                  <div className="relative flex h-36 w-full max-w-[46px] items-end justify-center">
                    {isHighlighted && (
                      <span className="absolute -top-7 rounded-lg bg-[#111318] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums shadow-xs">
                        {evt.seatsAvailable}
                      </span>
                    )}
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t-xl transition-all ${
                        evt.seatsAvailable === 0
                          ? "bg-hatch border border-[#E7E9EE]"
                          : isHighlighted
                            ? "bg-gradient-to-b from-[#7C4DFF] to-[#A78BFA]"
                            : "bg-[#EAEDF2]"
                      }`}
                    />
                  </div>
                  <span
                    title={evt.name}
                    className="w-full truncate text-center text-[11px] font-medium text-[#6B7280]"
                  >
                    {evt.eventCode}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Metrics Card (matching right-rail Employees / Attendance stats) */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-[#9CA3AF]" />
            <h2 className="text-[15px] font-semibold text-[#111318]">
              Live Pulse
            </h2>
          </div>
          <span className="rounded-md bg-[#111318] px-2 py-0.5 text-xs font-semibold text-white tabular-nums">
            {events.length}
          </span>
        </div>

        <div className="my-4 space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-[#F1F3F5] bg-[#F8F9FB] px-3.5 py-3">
            <span className="text-xs font-medium text-[#6B7280]">
              Total Seats Open
            </span>
            <span className="text-base font-bold text-[#111318] tabular-nums">
              {totalSeats}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[#F1F3F5] bg-[#F8F9FB] px-3.5 py-3">
            <span className="text-xs font-medium text-[#6B7280]">
              Average Ticket
            </span>
            <span className="text-base font-bold text-[#7C4DFF] tabular-nums">
              {formatCurrency(avgPrice)}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-[#8A92A0]">
          Real-time inventory synced directly with PostgreSQL transactions.
        </p>
      </div>
    </section>
  );
}
