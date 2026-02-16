import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Check, ArrowRight } from "lucide-react";
import type { ServiceItem } from "@/components/ServiceCatalog";
import { Link } from "wouter";

export function ServiceCard({
  service,
  compact,
  onBook,
}: {
  service: ServiceItem;
  compact?: boolean;
  onBook: (serviceKey: string) => void;
}) {
  return (
    <motion.div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-sm shadow-black/5",
        "transition-all duration-300 hover:shadow-soft hover:-translate-y-1 hover:border-border",
      )}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      data-testid={`service-card-${service.key}`}
    >
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:opacity-70" />
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-muted/60 ring-1 ring-border/70 transition-colors duration-300 group-hover:bg-primary/10 group-hover:ring-primary/20">
              <service.Icon className="h-5 w-5 text-foreground/80 group-hover:text-primary transition-colors duration-300" />
            </div>
            {service.highlight ? (
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {service.highlight}
              </span>
            ) : null}
          </div>
          <div className="text-lg font-bold">{service.title}</div>
          <p className="text-sm leading-relaxed text-muted-foreground">{service.description}</p>
        </div>
      </div>

      {!compact ? (
        <ul className="mt-5 grid gap-2 text-sm text-foreground/80">
          {service.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 text-primary" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
        <PrimaryButton
          className="w-full sm:w-auto"
          onClick={() => onBook(service.key)}
          data-testid={`book-service-${service.key}`}
        >
          Book This Service
          <ArrowRight className="h-4 w-4" />
        </PrimaryButton>
        <Link
          href="/services"
          className={cn(
            "w-full sm:w-auto rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-center text-sm font-semibold text-foreground/80",
            "hover:bg-muted/50 hover:text-foreground transition-all duration-200 ring-focus",
          )}
          onClick={() => {}}
          data-testid={`learn-service-${service.key}`}
        >
          Learn more
        </Link>
      </div>
    </motion.div>
  );
}
