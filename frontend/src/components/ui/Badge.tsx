import type { ReactNode } from "react";

type BadgeTone = "neutral" | "violet" | "emerald" | "rose" | "amber" | "dark";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-[#F3F4F6] text-[#4B5563] border-[#E7E9EE]",
  violet: "bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  dark: "bg-[#111318] text-white border-[#111318]",
};

export function Badge({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-0.5 text-xs font-medium capitalize ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
