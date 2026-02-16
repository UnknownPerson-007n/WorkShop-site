import { cn } from "@/lib/utils";

export function BookingStepper({
  step,
  steps,
}: {
  step: number;
  steps: { title: string; subtitle?: string }[];
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-black/5" data-testid="booking-stepper">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold tracking-wide text-muted-foreground">
            Step {step + 1} of {steps.length}
          </div>
          <div className="text-lg font-bold">{steps[step]?.title}</div>
          {steps[step]?.subtitle ? (
            <div className="text-sm text-muted-foreground">{steps[step]?.subtitle}</div>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {steps.map((_, i) => {
            const active = i === step;
            const done = i < step;
            return (
              <div
                key={i}
                className={cn(
                  "h-2.5 w-12 rounded-full border transition-all duration-300",
                  done
                    ? "bg-primary border-primary/30"
                    : active
                      ? "bg-primary/20 border-primary/30"
                      : "bg-muted/50 border-border/60",
                )}
                aria-hidden="true"
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
