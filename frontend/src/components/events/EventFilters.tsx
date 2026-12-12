import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import type { EventSearchFilters } from "../../types/event";
import { Button } from "../ui/Button";

interface EventFiltersProps {
  filters: EventSearchFilters;
  onChange: (next: EventSearchFilters) => void;
  onSearch: () => void;
  onReset: () => void;
  isLoading: boolean;
}

export function EventFilters({
  filters,
  onChange,
  onSearch,
  onReset,
  isLoading,
}: EventFiltersProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch();
  };

  const updateField = (key: keyof EventSearchFilters, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== ""
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E7E9EE] bg-white p-5 shadow-2xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#7C4DFF]" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-[#111318]">
            Search &amp; Filter Events
          </h2>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111318]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Event name..."
            value={filters.name || ""}
            onChange={(e) => updateField("name", e.target.value)}
            className="w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] py-2 pr-3 pl-9 text-xs text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
          />
        </div>

        <input
          type="text"
          placeholder="Venue..."
          value={filters.venue || ""}
          onChange={(e) => updateField("venue", e.target.value)}
          className="w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] px-3 py-2 text-xs text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
        />

        <select
          aria-label="Category"
          value={filters.category || ""}
          onChange={(e) => updateField("category", e.target.value)}
          className="w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] px-3 py-2 text-xs text-[#111318] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
          <option value="other">Other</option>
        </select>

        <input
          type="number"
          min="0"
          step="1"
          placeholder="Min price (₹)"
          value={filters.minPrice || ""}
          onChange={(e) => updateField("minPrice", e.target.value)}
          className="w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] px-3 py-2 text-xs text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
        />

        <input
          type="number"
          min="0"
          step="1"
          placeholder="Max price (₹)"
          value={filters.maxPrice || ""}
          onChange={(e) => updateField("maxPrice", e.target.value)}
          className="w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] px-3 py-2 text-xs text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F5] pt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
          <span>Date range:</span>
          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate || ""}
            onChange={(e) => updateField("startDate", e.target.value)}
            className="rounded-lg border border-[#E7E9EE] bg-[#F8F9FB] px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
          />
          <span>to</span>
          <input
            type="date"
            aria-label="End date"
            value={filters.endDate || ""}
            onChange={(e) => updateField("endDate", e.target.value)}
            className="rounded-lg border border-[#E7E9EE] bg-[#F8F9FB] px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#7C4DFF] focus:bg-white focus:outline-none"
          />
        </div>

        <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
          Apply Filters
        </Button>
      </div>
    </form>
  );
}
