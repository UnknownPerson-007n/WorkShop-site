import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  variant?: "primary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
};

export function PrimaryButton({
  className,
  isLoading,
  children,
  variant = "primary",
  size = "md",
  disabled,
  ...props
}: Props) {
  const testId =
    "data-testid" in props && typeof props["data-testid"] === "string"
      ? props["data-testid"]
      : undefined;
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold ring-focus transition-all duration-200 ease-out " +
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none";

  const sizes: Record<typeof size, string> = {
    sm: "px-3.5 py-2 text-sm",
    md: "px-5 py-3 text-sm",
    lg: "px-6 py-3.5 text-base",
  };

  const variants: Record<typeof variant, string> = {
    primary:
      "bg-gradient-to-b from-primary to-primary/85 text-primary-foreground " +
      "shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md " +
      "border border-primary/20",
    outline:
      "bg-background text-foreground border border-border/70 shadow-sm shadow-black/5 " +
      "hover:border-border hover:bg-muted/50 hover:-translate-y-0.5 active:translate-y-0 active:bg-muted/70",
    ghost:
      "bg-transparent text-foreground hover:bg-muted/60 active:bg-muted/80 border border-transparent",
    danger:
      "bg-gradient-to-b from-destructive to-destructive/85 text-destructive-foreground " +
      "shadow-lg shadow-destructive/20 hover:shadow-xl hover:shadow-destructive/25 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md " +
      "border border-destructive/20",
  };

  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={cn(base, sizes[size], variants[variant], className)}
      data-testid={testId}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}
