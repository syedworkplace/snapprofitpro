import { Lock } from "lucide-react";

interface ProBadgeProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export function ProBadge({
  label = "PRO",
  compact = false,
  className = "",
}: ProBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md border border-amber-400/40 bg-amber-400/15 font-bold uppercase tracking-wider text-amber-300 leading-none whitespace-nowrap shrink-0 ${
        compact ? "px-1 py-0.5 text-[9px]" : "px-1.5 py-0.5 text-[10px]"
      } ${className}`}
    >
      <Lock
        className={compact ? "h-2.5 w-2.5" : "h-2.5 w-2.5"}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
