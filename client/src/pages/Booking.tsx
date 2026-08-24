import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { SectionHeader } from "@/components/SectionHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { BookingStepper } from "@/components/BookingStepper";
import { useToast } from "@/hooks/use-toast";
import { useCreateBooking, useAvailability } from "@/hooks/use-bookings";
import { api } from "@shared/routes";
import { serviceTypeEnum, WORKSHOP, type ServiceType } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { CheckCircle2, ArrowLeft, ArrowRight, CalendarClock, ShieldCheck, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const bookingSchema = api.bookings.create.input;

type BookingFormValues = z.infer<typeof bookingSchema>;

const timeSlots = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
] as const;

function parseQueryService(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get("service");
}

function toDateAtTime(date: Date, hhmm: string) {
  const [hh, mm] = hhmm.split(":").map((n) => Number(n));
  const d = new Date(date);
  d.setHours(hh, mm, 0, 0);
  return d;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function nextOpenDate(from: Date = new Date()) {
  const d = new Date(from);
  if (d.getDay() === WORKSHOP.closedWeekday) d.setDate(d.getDate() + 1);
  return d;
}

export default function Booking() {
  const { toast } = useToast();
  const create = useCreateBooking();

  const [step, setStep] = useState(0);
  const steps = useMemo(
    () => [
      { title: "Personal details", subtitle: "Tell us about you and your car" },
      { title: "Service & schedule", subtitle: "Pick service type and time slot" },
      { title: "Notes & confirm", subtitle: "Add extra details and submit" },
    ],
    [],
  );

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(nextOpenDate());
  const [selectedTime, setSelectedTime] = useState<(typeof timeSlots)[number]>("10:00");

  const availability = useAvailability(selectedDate);

  const bookedBySlot = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of availability.data?.slots ?? []) map.set(s.time, s.booked);
    return map;
  }, [availability.data]);

  const presetService = parseQueryService();
  const presetServiceValid = presetService ? serviceTypeEnum.safeParse(presetService).success : false;

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      carModel: "",
      serviceType: presetServiceValid ? (presetService as ServiceType) : "Mechanical Service",
      bookingDate: toDateAtTime(new Date(), "10:00"),
      notes: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    // keep bookingDate in sync with date/time selection
    if (selectedDate) {
      form.setValue("bookingDate", toDateAtTime(selectedDate, selectedTime), { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, selectedTime]);

  useEffect(() => {
    // preset from query can be non-bookable service label; ignore if not in enum.
    if (presetServiceValid) {
      form.setValue("serviceType", presetService as ServiceType, { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canGoNext = async () => {
    if (step === 0) {
      const ok = await form.trigger(["name", "email", "phone", "carModel"]);
      return ok;
    }
    if (step === 1) {
      const ok = await form.trigger(["serviceType", "bookingDate"]);
      return ok;
    }
    return true;
  };

  const submit = async (values: BookingFormValues) => {
    try {
      const res = await create.mutateAsync(values);
      toast({
        title: "Booking received",
        description: `Your booking ID is ${res.id}. We'll confirm shortly.`,
      });
      setStep(0);
      form.reset({
        name: "",
        email: "",
        phone: "",
        carModel: "",
        serviceType: "Mechanical Service",
        bookingDate: toDateAtTime(new Date(), "10:00"),
        notes: "",
      });
      setSelectedDate(nextOpenDate());
      setSelectedTime("10:00");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      toast({
        title: "Booking failed",
        description: e?.message ?? "Please review details and try again.",
        variant: "destructive",
      });
    }
  };

  const minDate = new Date();
  minDate.setHours(0, 0, 0, 0);

  return (
    <SiteShell>
      <Seo
        title="Booking — New Motor Land"
        description="Book your car service at New Motor Land. Choose service type, pick a time slot, and confirm in minutes."
        urlPath="/booking"
      />

      <section className="container-shell pt-12 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
              <SectionHeader
                eyebrow="Booking"
                title="Book a service slot in minutes"
                description="Choose a service, pick a date and time, and add notes. We’ll handle the rest with workshop-grade precision."
              />

              <div className="mt-8">
                <BookingStepper step={step} steps={steps} />
              </div>

              <form
                onSubmit={form.handleSubmit(submit)}
                className="mt-6 space-y-5"
                data-testid="booking-form"
              >
                <AnimatePresence mode="wait">
                  {step === 0 ? (
                    <motion.div
                      key="step-0"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="space-y-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-sm font-semibold" htmlFor="b-name">
                            Name
                          </label>
                          <Input
                            id="b-name"
                            placeholder="Your full name"
                            {...form.register("name")}
                            className="mt-2"
                            data-testid="booking-name"
                          />
                          {form.formState.errors.name ? (
                            <div className="mt-1 text-xs text-destructive">{form.formState.errors.name.message}</div>
                          ) : null}
                        </div>

                        <div>
                          <label className="text-sm font-semibold" htmlFor="b-phone">
                            Phone (10 digits)
                          </label>
                          <Input
                            id="b-phone"
                            placeholder="9876543210"
                            inputMode="numeric"
                            {...form.register("phone")}
                            className="mt-2"
                            data-testid="booking-phone"
                          />
                          {form.formState.errors.phone ? (
                            <div className="mt-1 text-xs text-destructive">{form.formState.errors.phone.message}</div>
                          ) : null}
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-semibold" htmlFor="b-email">
                          Email
                        </label>
                        <Input
                          id="b-email"
                          type="email"
                          placeholder="you@example.com"
                          {...form.register("email")}
                          className="mt-2"
                          data-testid="booking-email"
                        />
                        {form.formState.errors.email ? (
                          <div className="mt-1 text-xs text-destructive">{form.formState.errors.email.message}</div>
                        ) : null}
                      </div>

                      <div>
                        <label className="text-sm font-semibold" htmlFor="b-car">
                          Car model
                        </label>
                        <Input
                          id="b-car"
                          placeholder="e.g., Hyundai i20, Honda City, Swift..."
                          {...form.register("carModel")}
                          className="mt-2"
                          data-testid="booking-carModel"
                        />
                        {form.formState.errors.carModel ? (
                          <div className="mt-1 text-xs text-destructive">{form.formState.errors.carModel.message}</div>
                        ) : null}
                      </div>
                    </motion.div>
                  ) : null}

                  {step === 1 ? (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="space-y-5"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-sm font-semibold">Service type</label>
                          <div className="mt-2">
                            <Select
                              value={form.watch("serviceType")}
                              onValueChange={(v) => form.setValue("serviceType", v as ServiceType, { shouldValidate: true })}
                            >
                              <SelectTrigger className="ring-focus" data-testid="booking-serviceType">
                                <SelectValue placeholder="Select service" />
                              </SelectTrigger>
                              <SelectContent>
                                {serviceTypeEnum.options.map((s) => (
                                  <SelectItem key={s} value={s}>
                                    {s}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          {form.formState.errors.serviceType ? (
                            <div className="mt-1 text-xs text-destructive">
                              {form.formState.errors.serviceType.message as any}
                            </div>
                          ) : null}
                        </div>

                        <div>
                          <label className="text-sm font-semibold">Time slot</label>
                          <div className="mt-2 grid grid-cols-3 gap-2">
                            {timeSlots.map((t) => {
                              const active = selectedTime === t;
                              const bookedCount = bookedBySlot.get(t) ?? 0;
                              const full = bookedCount >= WORKSHOP.slotCapacity;
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setSelectedTime(t)}
                                  disabled={full}
                                  className={[
                                    "rounded-xl border px-3 py-2 text-sm font-semibold transition-all duration-200 ring-focus",
                                    full
                                      ? "cursor-not-allowed border-border/50 bg-muted/30 text-muted-foreground/50 line-through"
                                      : active
                                        ? "border-primary/30 bg-primary/10 text-foreground shadow-sm shadow-primary/10"
                                        : "border-border/70 bg-background/70 text-foreground/80 hover:bg-muted/50 hover:text-foreground hover:-translate-y-0.5",
                                  ].join(" ")}
                                  data-testid={`time-${t}`}
                                >
                                  {t}
                                  {full ? (
                                    <span className="block text-[10px] font-medium normal-case">Full</span>
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                          <div className="mt-2 text-xs text-muted-foreground">
                            Open Mon–Sat, 9 AM – 9 PM. Slots marked “Full” are already booked.
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-semibold flex items-center gap-2">
                          <CalendarClock className="h-4 w-4 text-primary" />
                          Date
                        </label>
                        <div className="mt-2 rounded-2xl border border-border/70 bg-background/70 p-3">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={(d) => setSelectedDate(d ?? selectedDate)}
                            disabled={(d) => d < minDate || d.getDay() === WORKSHOP.closedWeekday}
                          />
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          Sundays are marked closed—pick Monday–Saturday.
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground" data-testid="booking-datetime-preview">
                          Selected:{" "}
                          <span className="font-semibold text-foreground/85">
                            {selectedDate ? selectedDate.toDateString() : "—"} at {selectedTime}
                          </span>
                          {selectedDate && isSameDay(selectedDate, new Date()) ? (
                            <span className="ml-2 rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px]">
                              Today
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </motion.div>
                  ) : null}

                  {step === 2 ? (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="text-sm font-semibold" htmlFor="b-notes">
                          Notes (optional)
                        </label>
                        <Textarea
                          id="b-notes"
                          placeholder="Describe symptoms, preferred time, or additional requests..."
                          {...form.register("notes")}
                          className="mt-2 min-h-32"
                          data-testid="booking-notes"
                        />
                        {form.formState.errors.notes ? (
                          <div className="mt-1 text-xs text-destructive">{form.formState.errors.notes.message as any}</div>
                        ) : null}
                      </div>

                      <div className="rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 to-transparent p-5">
                        <div className="flex items-start gap-3">
                          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                            <CheckCircle2 className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="text-sm font-bold">Review before submitting</div>
                            <div className="mt-1 text-sm text-muted-foreground">
                              We’ll confirm by phone/email. Please make sure your details and slot are correct.
                            </div>
                            <div className="mt-3 grid gap-2 text-sm">
                              <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">Service</span>
                                <span className="font-semibold">{form.watch("serviceType")}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">Booking date</span>
                                <span className="font-semibold">
                                  {selectedDate ? selectedDate.toDateString() : "—"} {selectedTime}
                                </span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">Car model</span>
                                <span className="font-semibold">{form.watch("carModel") || "—"}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
                  <PrimaryButton
                    type="button"
                    variant="outline"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    disabled={step === 0}
                    data-testid="booking-back"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </PrimaryButton>

                  {step < 2 ? (
                    <PrimaryButton
                      type="button"
                      onClick={async () => {
                        const ok = await canGoNext();
                        if (!ok) {
                          toast({
                            title: "Check details",
                            description: "Please fix the highlighted fields to continue.",
                            variant: "destructive",
                          });
                          return;
                        }
                        setStep((s) => Math.min(2, s + 1));
                      }}
                      data-testid="booking-next"
                    >
                      Next
                      <ArrowRight className="h-4 w-4" />
                    </PrimaryButton>
                  ) : (
                    <PrimaryButton
                      type="submit"
                      isLoading={create.isPending}
                      onClick={() => {}}
                      data-testid="booking-submit"
                    >
                      Confirm Booking
                      <ArrowRight className="h-4 w-4" />
                    </PrimaryButton>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="space-y-5">
              <Card className="rounded-3xl border-border/70 p-6 shadow-soft sm:p-7" data-testid="booking-info">
                <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
                  <Sparkles className="h-4 w-4 text-primary" />
                  What you get
                </div>
                <div className="mt-3 text-2xl font-bold">Premium service benefits</div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Every booking includes careful inspection, transparent notes, and a workshop-grade quality check before delivery.
                </p>

                <div className="mt-5 grid gap-3">
                  {[
                    { title: "Clear recommendations", desc: "We explain the issue and options before major work." },
                    { title: "Quality verification", desc: "Diagnostics and road-testing when needed." },
                    { title: "Time-slot based", desc: "Convenient scheduling Mon–Sat, 9 AM to 9 PM." },
                  ].map((b) => (
                    <div key={b.title} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="mt-0.5 h-5 w-5 text-primary" />
                        <div>
                          <div className="text-sm font-bold">{b.title}</div>
                          <div className="text-sm text-muted-foreground">{b.desc}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="rounded-3xl border-border/70 p-6 shadow-soft sm:p-7">
                <div className="text-xs font-semibold tracking-wide text-muted-foreground">Quick tips</div>
                <div className="mt-2 text-lg font-bold">For faster diagnosis</div>
                <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    Mention warning lights or unusual sounds in Notes.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    Include recent repairs or service history (if any).
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    If it’s urgent, choose the earliest slot available.
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <div className="container-shell mt-14 sm:mt-16 mb-16">
        <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-primary/12 to-background p-8 shadow-soft sm:p-10">
          <div className="text-xs font-semibold tracking-wide text-muted-foreground">After booking</div>
          <div className="mt-2 text-3xl font-bold">We confirm, you relax.</div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Our team will confirm your slot and share any preparation tips. You’ll receive status updates through the workshop process.
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
