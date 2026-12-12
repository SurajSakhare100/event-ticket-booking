import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  size?: "sm" | "md";
}

export function Select({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Select...",
  size = "md",
}: SelectProps) {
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

  const selectedOption = options.find((opt) => opt.value === value);
  const paddingClass = size === "sm" ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm";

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
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-[#F8F9FB] text-left transition-colors ${paddingClass} ${
          isOpen
            ? "border-[#7C4DFF] bg-white ring-2 ring-[#7C4DFF]/15"
            : "border-[#E7E9EE] hover:border-[#D1D5DB]"
        }`}
      >
        <span
          className={`truncate ${
            selectedOption ? "text-[#111318]" : "text-[#9CA3AF]"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#6B7280] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 max-h-56 w-full overflow-auto rounded-xl border border-[#E7E9EE] bg-white p-1 shadow-lg"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? "bg-[#EDE9FE]/70 font-semibold text-[#5B21B6]"
                      : "text-[#374151] hover:bg-[#F3F4F6]"
                  }`}
                >
                  <span>{opt.label}</span>
                  {active && <Check className="h-3.5 w-3.5 text-[#7C4DFF]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
