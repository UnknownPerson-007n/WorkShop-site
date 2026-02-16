import { Wrench, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative grid place-items-center rounded-2xl p-2.5",
        "bg-gradient-to-br from-primary to-primary/70",
        "shadow-lg shadow-primary/20 ring-1 ring-primary/25",
        className,
      )}
      aria-hidden="true"
    >
      <Wrench className="h-5 w-5 text-primary-foreground" />
      <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-white/90 drop-shadow" />
    </div>
  );
}

export function BrandName({ className }: { className?: string }) {
  return (
    <div className={cn("leading-tight", className)}>
      <div className="text-[13px] font-semibold tracking-wide text-foreground/80">New Motor Land</div>
      <div className="text-[11px] text-muted-foreground">Workshop • Service • Care</div>
    </div>
  );
}
