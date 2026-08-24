import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { AnimatedSection } from "@/components/AnimatedSection";
import { SectionHeader } from "@/components/SectionHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useToast } from "@/hooks/use-toast";
import { useCreateContact } from "@/hooks/use-contact";
import { api } from "@shared/routes";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, PhoneCall, Mail, Clock, Send } from "lucide-react";
import { WORKSHOP_EMAIL } from "@/components/ContactInfo";

const formSchema = api.contact.create.input;

type FormValues = z.infer<typeof formSchema>;

export default function Contact() {
  const { toast } = useToast();
  const create = useCreateContact();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", message: "" },
    mode: "onChange",
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await create.mutateAsync(values);
      toast({
        title: "Message sent",
        description: "Thanks for reaching out. We'll get back to you shortly.",
      });
      form.reset();
    } catch (e: any) {
      toast({
        title: "Could not send message",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <SiteShell>
      <Seo
        title="Contact — New Motor Land"
        description="Contact New Motor Land in Madhapur, Hyderabad. Send a message, get service help, or book an appointment."
        urlPath="/contact"
      />

      <section className="container-shell pt-12 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
              <SectionHeader
                eyebrow="Contact"
                title="Tell us what you need"
                description="Share your details and message. We’ll respond quickly with next steps or recommendations."
              />

              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-8 space-y-4"
                data-testid="contact-form"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-semibold" htmlFor="name">
                      Name
                    </label>
                    <Input
                      id="name"
                      placeholder="Your full name"
                      {...form.register("name")}
                      className="mt-2"
                      data-testid="contact-name"
                    />
                    {form.formState.errors.name ? (
                      <div className="mt-1 text-xs text-destructive">
                        {form.formState.errors.name.message}
                      </div>
                    ) : null}
                  </div>
                  <div>
                    <label className="text-sm font-semibold" htmlFor="phone">
                      Phone (10 digits)
                    </label>
                    <Input
                      id="phone"
                      placeholder="9876543210"
                      inputMode="numeric"
                      {...form.register("phone")}
                      className="mt-2"
                      data-testid="contact-phone"
                    />
                    {form.formState.errors.phone ? (
                      <div className="mt-1 text-xs text-destructive">
                        {form.formState.errors.phone.message}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold" htmlFor="email">
                    Email
                  </label>
                  <Input
                    id="email"
                    placeholder="you@example.com"
                    type="email"
                    {...form.register("email")}
                    className="mt-2"
                    data-testid="contact-email"
                  />
                  {form.formState.errors.email ? (
                    <div className="mt-1 text-xs text-destructive">
                      {form.formState.errors.email.message}
                    </div>
                  ) : null}
                </div>

                <div>
                  <label className="text-sm font-semibold" htmlFor="message">
                    Message
                  </label>
                  <Textarea
                    id="message"
                    placeholder="Tell us what’s going on with your car, or ask a question..."
                    {...form.register("message")}
                    className="mt-2 min-h-32"
                    data-testid="contact-message"
                  />
                  {form.formState.errors.message ? (
                    <div className="mt-1 text-xs text-destructive">
                      {form.formState.errors.message.message}
                    </div>
                  ) : null}
                </div>

                <div className="pt-2">
                  <PrimaryButton
                    type="submit"
                    className="w-full"
                    isLoading={create.isPending}
                    onClick={() => {}}
                    data-testid="contact-submit"
                  >
                    Send Message
                    <Send className="h-4 w-4" />
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-6">
            <AnimatedSection className="space-y-5" delay={0.05}>
              <Card className="overflow-hidden rounded-3xl border-border/70 shadow-soft">
                <div className="p-6 sm:p-7">
                  <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                    Visit us
                  </div>
                  <div className="mt-2 text-2xl font-bold">
                    Madhapur, Hyderabad
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Survey of India Colony, Siddhi Vinayak Nagar, Madhapur,
                    Hyderabad - 500081
                  </p>
                </div>
                <div className="h-[320px] w-full bg-muted/40">
                  <iframe
                    title="New Motor Land location map"
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src="https://www.google.com/maps?q=Survey%20of%20India%20Colony,%20Siddhi%20Vinayak%20Nagar,%20Madhapur,%20Hyderabad%20-%20500081&output=embed"
                    data-testid="contact-map"
                  />
                </div>
              </Card>

              <div className="grid gap-5 sm:grid-cols-2">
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
                    label: "Working Hours",
                    value: "Mon–Sat 9:00 AM – 9:00 PM (Sun closed)",
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
                    data-testid={`contact-card-${c.label}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                        <c.Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">{c.label}</div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {c.value}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      <div className="container-shell mt-14 sm:mt-16 mb-16">
        <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-primary/12 to-background p-8 shadow-soft sm:p-10">
          <div className="text-xs font-semibold tracking-wide text-muted-foreground">
            Prefer booking?
          </div>
          <div className="mt-2 text-3xl font-bold">
            Book a time slot in minutes
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Use our time-slot booking form to schedule mechanical service, AC
            service, denting, or painting—today or any future date.
          </p>
          <div className="mt-6">
            <a
              href="/booking"
              className="inline-block"
              data-testid="contact-booking-cta"
            >
              <PrimaryButton size="lg" onClick={() => {}}>
                Go to Booking
              </PrimaryButton>
            </a>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
