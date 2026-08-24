import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { AnimatedSection } from "@/components/AnimatedSection";
import { SectionHeader } from "@/components/SectionHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Link } from "wouter";
import { ArrowRight, BadgeCheck, Shield, Timer, Wrench, Users, ListChecks, CalendarDays, MessageSquareText, Sparkles } from "lucide-react";

export default function About() {
  return (
    <SiteShell>
      <Seo
        title="About — New Motor Land"
        description="Learn about New Motor Land: our mission, values, and commitment to precision workshop service in Madhapur, Hyderabad."
        urlPath="/about"
      />

      <section className="container-shell pt-12 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Our story
              </div>

              <h1 className="mt-4 text-balance text-4xl font-bold sm:text-5xl" data-testid="about-title">
                Built like a workshop. Designed like a premium service.
              </h1>

              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                New Motor Land is a modern car workshop in Madhapur—focused on precise diagnosis, clean workmanship, and a transparent process.
                We care about what drivers care about: reliability, safety, and a finish that looks and feels right.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  { title: "Mission", desc: "Deliver premium workshop care with clarity, quality, and respect for your time." },
                  { title: "Vision", desc: "Be the most trusted neighborhood workshop—where service feels modern and dependable." },
                ].map((x) => (
                  <div
                    key={x.title}
                    className="rounded-2xl border border-border/70 bg-background/70 p-5 shadow-sm shadow-black/5"
                    data-testid={`about-${x.title}`}
                  >
                    <div className="text-sm font-bold">{x.title}</div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/booking" className="w-full sm:w-auto">
                  <PrimaryButton size="lg" className="w-full sm:w-auto group" onClick={() => {}} data-testid="about-cta-book">
                    Book Service Now
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </PrimaryButton>
                </Link>
                <Link href="/contact" className="w-full sm:w-auto">
                  <PrimaryButton size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => {}} data-testid="about-cta-contact">
                    Contact
                  </PrimaryButton>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground">At a glance</div>
              <div className="mt-2 text-2xl font-bold">Numbers that reflect consistency</div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  { value: "150+", label: "Happy Customers" },
                  { value: "9+", label: "Expert Services" },
                  { value: "6", label: "Days a Week" },
                  { value: "100%", label: "Genuine Parts" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-border/70 bg-background/70 p-5 text-center shadow-sm shadow-black/5"
                    data-testid={`stat-${s.label}`}
                  >
                    <div className="text-3xl font-bold">{s.value}</div>
                    <div className="mt-1 text-xs font-semibold tracking-wide text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 to-transparent p-5">
                <div className="text-sm font-bold">Core values</div>
                <div className="mt-4 grid gap-3">
                  {[
                    { Icon: BadgeCheck, title: "Integrity", desc: "We recommend only what your car truly needs." },
                    { Icon: Timer, title: "Reliability", desc: "Consistent timelines and quality checks after service." },
                    { Icon: Shield, title: "Safety", desc: "We prioritize the systems that keep you protected." },
                    { Icon: Wrench, title: "Craft", desc: "Clean workmanship, precision tools, premium finish." },
                  ].map((v) => (
                    <div
                      key={v.title}
                      className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/70 p-4"
                      data-testid={`value-${v.title}`}
                    >
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                        <v.Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">{v.title}</div>
                        <div className="text-sm text-muted-foreground">{v.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatedSection className="container-shell mt-16 sm:mt-20 mb-16">
        <SectionHeader
          eyebrow="Why choose us"
          title="Workshop discipline with modern service"
          description="We treat service like a process—inspect, fix, verify—so your car comes back exactly as it should."
          align="center"
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              Icon: MessageSquareText,
              title: "Clear communication",
              desc: "We explain the issue and options before any major work begins.",
            },
            { Icon: Sparkles, title: "Clean workmanship", desc: "Careful handling, tidy processes, and attention to detail." },
            { Icon: ListChecks, title: "Quality checks", desc: "Road testing and verification to ensure the fix is real." },
            { Icon: BadgeCheck, title: "Premium finish", desc: "From paint to panel fit—details are refined." },
            { Icon: CalendarDays, title: "Convenient scheduling", desc: "Time-slot booking Monday–Saturday, 9 AM to 9 PM." },
            { Icon: Users, title: "Trusted recommendations", desc: "Honest advice focused on safety and longevity." },
          ].map((x) => (
            <div
              key={x.title}
              className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
              data-testid={`about-highlight-${x.title}`}
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                <x.Icon className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 text-lg font-bold">{x.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.desc}</p>
            </div>
          ))}
        </div>
      </AnimatedSection>
    </SiteShell>
  );
}
