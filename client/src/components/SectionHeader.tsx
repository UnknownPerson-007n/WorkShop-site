import { cn } from "@/lib/utils";

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" ? "text-center mx-auto max-w-2xl" : "max-w-2xl",
        className,
      )}
    >
      {eyebrow ? (
        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs font-semibold tracking-wide text-foreground/80">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span data-testid="section-eyebrow">{eyebrow}</span>
        </div>
      ) : null}
      <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl" data-testid="section-title">
        {title}
      </h2>
      {description ? (
        <p className="text-balance text-base leading-relaxed text-muted-foreground sm:text-lg" data-testid="section-description">
          {description}
        </p>
      ) : null}
    </div>
  );
}
