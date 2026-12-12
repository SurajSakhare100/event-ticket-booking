import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import type { EventSearchFilters } from "../../types/event";
import { Button } from "../ui/Button";
import { DatePicker } from "../ui/DatePicker";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";

interface EventFiltersProps {
  filters: EventSearchFilters;
  onChange: (next: EventSearchFilters) => void;
  onSearch: () => void;
  onReset: () => void;
  isLoading: boolean;
}

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "" },
  { label: "Concert", value: "concert" },
  { label: "Conference", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
  { label: "Other", value: "other" },
];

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
          <Search className="pointer-events-none absolute top-1/2 left-3 z-10 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
          <Input
            type="text"
            placeholder="Event name..."
            value={filters.name || ""}
            onChange={(e) => updateField("name", e.target.value)}
            className="py-2 pl-9 text-xs"
          />
        </div>

        <Input
          type="text"
          placeholder="Venue..."
          value={filters.venue || ""}
          onChange={(e) => updateField("venue", e.target.value)}
          className="py-2 text-xs"
        />

        <Select
          size="sm"
          value={filters.category || ""}
          onChange={(val) => updateField("category", val)}
          options={CATEGORY_OPTIONS}
          placeholder="All Categories"
        />

        <Input
          type="number"
          min="0"
          step="1"
          placeholder="Min price (₹)"
          value={filters.minPrice || ""}
          onChange={(e) => updateField("minPrice", e.target.value)}
          className="py-2 text-xs"
        />

        <Input
          type="number"
          min="0"
          step="1"
          placeholder="Max price (₹)"
          value={filters.maxPrice || ""}
          onChange={(e) => updateField("maxPrice", e.target.value)}
          className="py-2 text-xs"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F5] pt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
          <span>Date range:</span>
          <DatePicker
            ariaLabel="Start date"
            placeholder="Start date"
            value={filters.startDate || ""}
            onChange={(val) => updateField("startDate", val)}
          />
          <span>to</span>
          <DatePicker
            ariaLabel="End date"
            placeholder="End date"
            value={filters.endDate || ""}
            onChange={(val) => updateField("endDate", val)}
          />
        </div>

        <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
          Apply Filters
        </Button>
      </div>
    </form>
  );
}
