import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ServiceCard } from "@/components/ServiceCard";
import { serviceBySlug, services } from "@/components/ServiceCatalog";
import NotFound from "@/pages/not-found";
import { Link, useParams } from "wouter";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  ShieldCheck,
} from "lucide-react";

export default function ServiceDetail() {
  const params = useParams();
  const slug = params.slug ?? "";
  const service = serviceBySlug(slug);

  if (!service) {
    return <NotFound />;
  }

  const related = services.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <SiteShell>
      <Seo
        title={`${service.title} in Madhapur — New Motor Land`}
        description={service.description}
        urlPath={`/services/${service.slug}`}
      />

      <section className="container-shell pt-12 sm:pt-16">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          data-testid="service-detail-back"
        >
          <ArrowLeft className="h-4 w-4" />
          All services
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                  <service.Icon className="h-6 w-6 text-primary" />
                </div>
                {service.highlight ? (
                  <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {service.highlight}
                  </span>
                ) : null}
              </div>

              <h1
                className="mt-5 text-balance text-4xl font-bold sm:text-5xl"
                data-testid="service-detail-title"
              >
                {service.title}
              </h1>
              <p className="mt-2 text-base font-semibold text-primary/90">
                {service.tagline}
              </p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {service.description}
              </p>

              <div className="mt-8">
                <div className="text-sm font-bold">What's included</div>
                <ul className="mt-4 grid gap-3">
                  {service.included.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/70 p-4"
                      data-testid={`service-detail-included-${item}`}
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-sm font-medium text-foreground/85">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 to-transparent p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div className="text-sm leading-relaxed text-muted-foreground">
                    Every job starts with a clear estimate—labour and parts
                    listed separately—and ends with a quality check before your
                    car is handed back.
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={`/booking?service=${encodeURIComponent(service.key)}`} className="w-full sm:w-auto">
                  <PrimaryButton size="lg" className="w-full sm:w-auto group" onClick={() => {}} data-testid="service-detail-book">
                    Book this service
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </PrimaryButton>
                </Link>
                <Link href="/contact" className="w-full sm:w-auto">
                  <PrimaryButton size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => {}} data-testid="service-detail-ask">
                    Ask a question
                  </PrimaryButton>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-border/70 bg-card p-7 shadow-soft">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Clock className="h-4 w-4 text-primary" />
                Workshop hours
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Monday–Saturday: 9:00 AM – 9:00 PM
                <br />
                Sunday: Closed
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Slots fill up fast on weekends—book early to lock your preferred
                time.
              </p>
            </div>

            <div className="rounded-3xl border border-border/70 bg-card p-7 shadow-soft">
              <div className="text-sm font-bold">Key highlights</div>
              <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
                {service.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell mt-16 sm:mt-20 mb-16">
        <div className="text-2xl font-bold">Other services you may need</div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((s) => (
            <ServiceCard
              key={s.key}
              service={s}
              compact
              onBook={(serviceKey) => {
                window.location.href = `/booking?service=${encodeURIComponent(serviceKey)}`;
              }}
            />
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
