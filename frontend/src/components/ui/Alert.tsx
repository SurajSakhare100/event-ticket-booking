import { AlertCircle, CheckCircle2 } from "lucide-react";

export function Alert({
  tone = "error",
  message,
}: {
  tone?: "error" | "success";
  message: string;
}) {
  const isError = tone === "error";
  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
      )}
      <span>{message}</span>
    </div>
  );
}
