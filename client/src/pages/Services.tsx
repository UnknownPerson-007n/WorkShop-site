import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { AnimatedSection } from "@/components/AnimatedSection";
import { SectionHeader } from "@/components/SectionHeader";
import { services } from "@/components/ServiceCatalog";
import { ServiceCard } from "@/components/ServiceCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Link } from "wouter";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Services() {
  return (
    <SiteShell>
      <Seo
        title="Services — New Motor Land"
        description="Explore premium workshop services at New Motor Land: mechanical service, AC service, denting, painting, and more. Book your slot today."
        urlPath="/services"
      />

      <section className="container-shell pt-12 sm:pt-16">
        <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
            <Sparkles className="h-4 w-4 text-primary" />
            Detailed services
          </div>
          <h1 className="mt-4 text-balance text-4xl font-bold sm:text-5xl" data-testid="services-title">
            Workshop services built for quality
          </h1>
          <p className="mt-4 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            Each service is designed as a focused workflow—diagnose, repair, verify, and deliver. Choose what you need, or book and let our technicians recommend the best approach.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/booking" className="w-full sm:w-auto">
              <PrimaryButton size="lg" className="w-full sm:w-auto group" onClick={() => {}} data-testid="services-cta-book">
                Book Service Now
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </PrimaryButton>
            </Link>
            <Link href="/contact" className="w-full sm:w-auto">
              <PrimaryButton size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => {}} data-testid="services-cta-contact">
                Ask a question
              </PrimaryButton>
            </Link>
          </div>
        </div>
      </section>

      <AnimatedSection className="container-shell mt-10 sm:mt-12">
        <SectionHeader
          eyebrow="All services"
          title="Choose a service—book instantly"
          description="Tap any service to see exactly what's included, or book it directly. If you're unsure, pick Mechanical Service and describe the issue in notes."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard
              key={s.key}
              service={s}
              onBook={(serviceKey) => {
                const params = new URLSearchParams();
                params.set("service", serviceKey);
                window.location.href = `/booking?${params.toString()}`;
              }}
            />
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection className="container-shell mt-14 sm:mt-16 mb-16">
        <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-primary/12 via-background to-background p-8 shadow-soft sm:p-10">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
          <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground">Not sure what you need?</div>
              <div className="mt-2 text-3xl font-bold">Book a diagnostic slot</div>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Choose a time slot and describe symptoms—our team will assess and recommend the best plan with a clear, upfront estimate.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link href="/booking" className="w-full lg:w-auto">
                <PrimaryButton className="w-full lg:w-auto group" size="lg" onClick={() => {}} data-testid="services-diagnostic-cta">
                  Book Diagnostic
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </PrimaryButton>
              </Link>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </SiteShell>
  );
}
