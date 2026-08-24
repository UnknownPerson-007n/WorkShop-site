import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { AnimatedSection } from "@/components/AnimatedSection";
import { SectionHeader } from "@/components/SectionHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { services } from "@/components/ServiceCatalog";
import { ServiceCard } from "@/components/ServiceCard";
import { FaqSection } from "@/components/FaqSection";
import { WORKSHOP_EMAIL } from "@/components/ContactInfo";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Shield,
  Star,
  MapPin,
  PhoneCall,
  Mail,
  Users,
  MessageSquareHeart,
} from "lucide-react";

const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/search/?api=1&query=New+Motor+Land+Car+Workshop+Madhapur+Hyderabad";

export default function Home() {
  return (
    <SiteShell>
      <Seo
        title="New Motor Land — Premium Car Workshop in Madhapur"
        description="New Motor Land is a premium car workshop in Madhapur, Hyderabad. Mechanical service, AC service, denting, painting, and more. Book your service today."
        urlPath="/"
      />

      {/* HERO */}
      <section className="container-shell pt-12 sm:pt-16 lg:pt-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-semibold text-foreground/80 shadow-sm shadow-black/5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Trusted workshop care in Madhapur
            </div>

            <h1
              className="mt-5 text-balance text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl"
              data-testid="home-hero-title"
            >
              Precision service.
              <span className="block bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent">
                Premium finish.
              </span>
            </h1>

            <p
              className="mt-5 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg"
              data-testid="home-hero-subtitle"
            >
              From diagnostics to detailing—New Motor Land delivers
              workshop-grade expertise with a clean, modern customer experience.
              Book in minutes and get your car back in peak condition.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/booking" className="w-full sm:w-auto">
                <PrimaryButton
                  size="lg"
                  className="w-full sm:w-auto group"
                  onClick={() => {}}
                  data-testid="hero-cta"
                >
                  Book Service Now
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </PrimaryButton>
              </Link>
              <Link href="/services" className="w-full sm:w-auto">
                <PrimaryButton
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => {}}
                  data-testid="hero-secondary"
                >
                  View Services
                </PrimaryButton>
              </Link>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                {
                  Icon: BadgeCheck,
                  label: "Expert Technicians",
                  sub: "Certified & careful",
                },
                {
                  Icon: Clock,
                  label: "Quick Turnaround",
                  sub: "Time slots available",
                },
                {
                  Icon: Shield,
                  label: "Quality Promise",
                  sub: "Transparent service",
                },
              ].map((i) => (
                <div
                  key={i.label}
                  className="rounded-2xl border border-border/70 bg-background/70 p-4 shadow-sm shadow-black/5"
                  data-testid={`hero-pill-${i.label}`}
                >
                  <i.Icon className="h-5 w-5 text-primary" />
                  <div className="mt-3 text-sm font-bold">{i.label}</div>
                  <div className="text-xs text-muted-foreground">{i.sub}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              ease: [0.2, 0.8, 0.2, 1],
              delay: 0.05,
            }}
          >
            <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
              <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
              <div className="absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-black/10 blur-3xl" />

              <div className="relative">
                <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                  Today’s workshop snapshot
                </div>
                <div className="mt-2 text-2xl font-bold">
                  Service slots open
                </div>
                <div className="mt-4 grid gap-3">
                  {[
                    { label: "Mechanical check", value: "45 min estimate" },
                    { label: "AC performance test", value: "30 min estimate" },
                    { label: "Bodywork assessment", value: "15 min estimate" },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className="rounded-2xl border border-border/70 bg-background/70 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm hover:shadow-black/10"
                      data-testid={`hero-row-${r.label}`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-bold">{r.label}</div>
                          <div className="text-xs text-muted-foreground">
                            {r.value}
                          </div>
                        </div>
                        <div className="h-9 w-9 rounded-xl bg-primary/10 ring-1 ring-primary/20" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 to-transparent p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-bold">Trusted locally</div>
                      <div className="mt-1 flex items-center gap-1 text-primary">
                        <Users className="h-4 w-4" />
                        <span className="font-bold">150+</span>
                        <span className="text-xs text-muted-foreground">
                          happy customers
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Mon–Sat, 9 AM – 9 PM
                      </div>
                    </div>
                    <Link href="/booking" className="shrink-0">
                      <PrimaryButton
                        size="sm"
                        onClick={() => {}}
                        data-testid="hero-card-cta"
                      >
                        Book
                        <ArrowRight className="h-4 w-4" />
                      </PrimaryButton>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SERVICES OVERVIEW */}
      <AnimatedSection className="container-shell mt-16 sm:mt-20">
        <SectionHeader
          eyebrow="Services"
          title="Everything your car needs, under one roof"
          description="Nine focused services—from core mechanical work to car modifications—delivered with workshop discipline and modern care."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s) => (
            <ServiceCard
              key={s.key}
              service={s}
              compact
              onBook={(serviceKey) => {
                const params = new URLSearchParams();
                params.set("service", serviceKey);
                window.location.href = `/booking?${params.toString()}`;
              }}
            />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center">
          <Link href="/services">
            <PrimaryButton
              variant="outline"
              onClick={() => {}}
              data-testid="home-services-more"
            >
              Explore all services
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </Link>
        </div>
      </AnimatedSection>

      {/* WHY CHOOSE US */}
      <AnimatedSection className="container-shell mt-16 sm:mt-20">
        <SectionHeader
          eyebrow="Why New Motor Land"
          title="A workshop experience that feels premium"
          description="We blend deep mechanical expertise with a clean, transparent process—so you always know what’s happening with your car."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              Icon: BadgeCheck,
              title: "Transparent diagnostics",
              desc: "Clear explanations, honest estimates, and the right fix—no surprises.",
            },
            {
              Icon: Shield,
              title: "Precision workmanship",
              desc: "Workshop-grade tools, clean processes, consistent results.",
            },
            {
              Icon: Clock,
              title: "Customer-first timing",
              desc: "Open Mon–Sat, 9 AM to 9 PM—slots that match your schedule.",
            },
            {
              Icon: Star,
              title: "Quality finishes",
              desc: "From paint to panel gaps—details are handled with care.",
            },
          ].map((c) => (
            <div
              key={c.title}
              className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
              data-testid={`why-${c.title}`}
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                <c.Icon className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 text-lg font-bold">{c.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {c.desc}
              </p>
            </div>
          ))}
        </div>
      </AnimatedSection>

      {/* TESTIMONIALS */}
      <AnimatedSection className="container-shell mt-16 sm:mt-20">
        <SectionHeader
          eyebrow="Testimonials"
          title="Trusted by drivers who care about their car"
          description="Real feedback from customers who value quality, communication, and a clean finish."
          align="center"
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Ravi K.",
              quote:
                "The mechanical service was super professional. They explained everything clearly and the car drives smoother than ever.",
            },
            {
              name: "Ananya S.",
              quote:
                "AC service was quick and effective. Clean workshop, great communication, and the cooling is back to perfect.",
            },
            {
              name: "Imran H.",
              quote:
                "Denting + painting finish looks premium. Color match was spot-on and delivered on time.",
            },
          ].map((t) => (
            <div
              key={t.name}
              className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-sm shadow-black/5"
              data-testid={`testimonial-${t.name}`}
            >
              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
              <div className="relative">
                <div
                  className="flex items-center gap-2 text-primary"
                  aria-hidden="true"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-primary stroke-primary"
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/85">
                  “{t.quote}”
                </p>
                <div className="mt-4 text-sm font-bold">{t.name}</div>
                <div className="text-xs text-muted-foreground">
                  Madhapur, Hyderabad
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center">
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">
            <PrimaryButton variant="outline" onClick={() => {}} data-testid="home-google-reviews">
              <MessageSquareHeart className="h-4 w-4" />
              Read reviews on Google
            </PrimaryButton>
          </a>
        </div>
      </AnimatedSection>

      {/* FAQ */}
      <AnimatedSection className="container-shell mt-16 sm:mt-20">
        <SectionHeader
          eyebrow="FAQ"
          title="Questions customers ask us most"
          description="Everything you need to know before your visit."
          align="center"
        />
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqSection />
        </div>
      </AnimatedSection>

      {/* CONTACT PREVIEW */}
      <AnimatedSection className="container-shell mt-16 sm:mt-20 mb-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Get in touch"
              title="Questions? We’re quick to respond."
              description="Contact us for estimates, availability, and service recommendations. Or book instantly in a few steps."
            />

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                {
                  Icon: MapPin,
                  label: "Location",
                  value: "Madhapur, Hyderabad - 500081",
                },
                { Icon: PhoneCall, label: "Phone", value: "+91 96427 43070" },
                {
                  Icon: Mail,
                  label: "Email",
                  value: WORKSHOP_EMAIL,
                },
                {
                  Icon: Clock,
                  label: "Hours",
                  value: "Mon–Sat 9:00 AM – 9:00 PM (Sun closed)",
                },
              ].map((i) => (
                <div
                  key={i.label}
                  className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-black/5"
                  data-testid={`contact-preview-${i.label}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                      <i.Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{i.label}</div>
                      <div className="text-sm text-muted-foreground">
                        {i.value}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="w-full sm:w-auto">
                <PrimaryButton
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => {}}
                  data-testid="home-contact-cta"
                >
                  Contact
                </PrimaryButton>
              </Link>
              <Link href="/booking" className="w-full sm:w-auto">
                <PrimaryButton
                  className="w-full sm:w-auto group"
                  onClick={() => {}}
                  data-testid="home-book-cta"
                >
                  Book Service Now
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </PrimaryButton>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                Quick promise
              </div>
              <div className="mt-2 text-2xl font-bold">
                Clean process, premium result.
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                We keep the workshop experience simple: pick a service, choose a
                time slot, and we take care of the rest.
              </p>

              <div className="mt-5 grid gap-3">
                {[
                  "Upfront service recommendations",
                  "Careful handling & clean finishing",
                  "Time-slot based scheduling",
                  "Workshop-grade diagnostics",
                ].map((x) => (
                  <div
                    key={x}
                    className="flex items-start gap-2 rounded-2xl border border-border/70 bg-background/70 p-4"
                    data-testid={`promise-${x}`}
                  >
                    <BadgeCheck className="mt-0.5 h-5 w-5 text-primary" />
                    <div className="text-sm font-semibold text-foreground/85">
                      {x}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </SiteShell>
  );
}
