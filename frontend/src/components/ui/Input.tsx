import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-[#4B5563]"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111318] placeholder:text-[#9CA3AF] transition-colors focus:border-[#7C4DFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/15 ${
          error ? "border-rose-400 bg-rose-50/40" : ""
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
