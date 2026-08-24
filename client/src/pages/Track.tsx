import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { SectionHeader } from "@/components/SectionHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { CancelBookingDialog } from "@/components/CancelBookingDialog";
import { useToast } from "@/hooks/use-toast";
import { useLookupBooking, useCancelBooking } from "@/hooks/use-bookings";
import { bookingLookupSchema } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Search,
  CircleDashed,
  Clock,
  PlayCircle,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Car,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

const lookupFormSchema = bookingLookupSchema;
type LookupFormValues = z.infer<typeof lookupFormSchema>;

type TrackedBooking = {
  id: string;
  name: string;
  carModel: string;
  serviceType: string;
  bookingDate: string | Date;
  notes?: string | null;
  status: string;
};

function coerceDate(v: any) {
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

const STEPS = [
  { key: "pending", label: "Requested", Icon: CircleDashed },
  { key: "confirmed", label: "Confirmed", Icon: Clock },
  { key: "in_progress", label: "In workshop", Icon: PlayCircle },
  { key: "completed", label: "Ready / Done", Icon: CheckCircle2 },
];

export default function Track() {
  const { toast } = useToast();
  const lookup = useLookupBooking();
  const cancel = useCancelBooking();

  const [booking, setBooking] = useState<TrackedBooking | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const form = useForm<LookupFormValues>({
    resolver: zodResolver(lookupFormSchema),
    defaultValues: { id: "", phone: "" },
    mode: "onChange",
  });

  const onSubmit = async (values: LookupFormValues) => {
    setBooking(null);
    try {
      const found = await lookup.mutateAsync(values);
      setBooking(found as unknown as TrackedBooking);
    } catch (e: any) {
      toast({
        title: "Booking not found",
        description: e?.message ?? "Check the ID and phone number.",
        variant: "destructive",
      });
    }
  };

  const handleCancel = async (reason?: string) => {
    if (!booking) return;
    try {
      await cancel.mutateAsync({
        id: booking.id,
        reason,
        phone: form.getValues("phone"),
      });
      toast({
        title: "Booking cancelled",
        description: "A confirmation email has been sent to you.",
      });
      const refreshed = await lookup.mutateAsync({
        id: booking.id,
        phone: form.getValues("phone"),
      });
      setBooking(refreshed as unknown as TrackedBooking);
    } catch (e: any) {
      toast({
        title: "Cancellation failed",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  const when = booking ? coerceDate(booking.bookingDate) : null;
  const isCancelled = booking?.status === "cancelled";
  const currentStep = booking
    ? Math.max(0, STEPS.findIndex((s) => s.key === booking.status))
    : -1;

  return (
    <SiteShell>
      <Seo
        title="Track Booking — New Motor Land"
        description="Track your car service booking at New Motor Land using your booking ID and phone number."
        urlPath="/track"
      />

      <section className="container-shell pt-12 sm:pt-16 mb-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
              <SectionHeader
                eyebrow="Track booking"
                title="Check your service status"
                description="Enter your booking ID and the phone number you booked with."
              />

              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-4"
                data-testid="track-form"
              >
                <div>
                  <label className="text-sm font-semibold" htmlFor="t-id">
                    Booking ID
                  </label>
                  <Input
                    id="t-id"
                    placeholder="e.g., V1StGXR8_Z5jdHi6B-myT"
                    {...form.register("id")}
                    className="mt-2 font-mono"
                    data-testid="track-id"
                  />
                  {form.formState.errors.id ? (
                    <div className="mt-1 text-xs text-destructive">
                      {form.formState.errors.id.message}
                    </div>
                  ) : null}
                </div>

                <div>
                  <label className="text-sm font-semibold" htmlFor="t-phone">
                    Phone number used while booking
                  </label>
                  <Input
                    id="t-phone"
                    placeholder="9876543210"
                    inputMode="numeric"
                    {...form.register("phone")}
                    className="mt-2"
                    data-testid="track-phone"
                  />
                  {form.formState.errors.phone ? (
                    <div className="mt-1 text-xs text-destructive">
                      {form.formState.errors.phone.message}
                    </div>
                  ) : null}
                </div>

                <PrimaryButton
                  type="submit"
                  className="w-full"
                  isLoading={lookup.isPending}
                  onClick={() => {}}
                  data-testid="track-submit"
                >
                  <Search className="h-4 w-4" />
                  Find my booking
                </PrimaryButton>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Your booking ID was shown when you booked and is also included
                  in the confirmation email.
                </p>
              </form>
            </div>
          </div>

          <div className="lg:col-span-7">
            {!booking ? (
              <Card className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-3xl border-dashed border-border/70 bg-muted/20 p-10 text-center shadow-none">
                <Search className="h-8 w-8 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">
                  Enter your details to see live status, schedule, and car info.
                </p>
              </Card>
            ) : (
              <div
                className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10"
                data-testid="track-result"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                      Booking ID
                    </div>
                    <div className="font-mono text-sm font-bold">{booking.id}</div>
                  </div>
                  {isCancelled ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-destructive/20 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                      <XCircle className="h-3.5 w-3.5" />
                      Cancelled
                    </span>
                  ) : null}
                </div>

                {!isCancelled ? (
                  <div className="mt-8">
                    <div className="relative grid grid-cols-4 gap-2">
                      <div className="absolute left-[12.5%] right-[12.5%] top-5 h-0.5 bg-border" />
                      <div
                        className="absolute left-[12.5%] top-5 h-0.5 bg-primary transition-all duration-500"
                        style={{
                          width: `calc(${(currentStep / (STEPS.length - 1)) * 75}% )`,
                        }}
                      />
                      {STEPS.map((s, i) => {
                        const done = i <= currentStep;
                        return (
                          <div
                            key={s.key}
                            className="relative z-10 flex flex-col items-center gap-2 text-center"
                            data-testid={`track-step-${s.key}`}
                          >
                            <div
                              className={cn(
                                "grid h-10 w-10 place-items-center rounded-full border-2 transition-colors duration-300",
                                done
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background text-muted-foreground",
                              )}
                            >
                              <s.Icon className="h-4 w-4" />
                            </div>
                            <div
                              className={cn(
                                "text-[11px] font-semibold sm:text-xs",
                                done
                                  ? "text-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {s.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-muted-foreground">
                    This booking was cancelled. Book a new slot anytime from the
                    Booking page.
                  </div>
                )}

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      Icon: Car,
                      label: "Car",
                      value: booking.carModel,
                    },
                    {
                      Icon: Wrench,
                      label: "Service",
                      value: booking.serviceType,
                    },
                    {
                      Icon: CalendarClock,
                      label: "Scheduled for",
                      value: when
                        ? `${when.toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })} • ${when.toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`
                        : String(booking.bookingDate),
                    },
                    {
                      Icon: CircleDashed,
                      label: "Booked by",
                      value: booking.name,
                    },
                  ].map((i) => (
                    <div
                      key={i.label}
                      className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/70 p-4"
                      data-testid={`track-info-${i.label}`}
                    >
                      <i.Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                      <div>
                        <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                          {i.label}
                        </div>
                        <div className="text-sm font-semibold">{i.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {booking.notes ? (
                  <div className="mt-4 rounded-2xl border border-border/70 bg-muted/30 p-4">
                    <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                      Notes
                    </div>
                    <div className="mt-1 text-sm text-foreground/85 whitespace-pre-wrap">
                      {booking.notes}
                    </div>
                  </div>
                ) : null}

                {!isCancelled && booking.status !== "completed" ? (
                  <div className="mt-8">
                    <PrimaryButton
                      variant="outline"
                      onClick={() => setCancelOpen(true)}
                      disabled={cancel.isPending}
                      data-testid="track-cancel"
                    >
                      Cancel this booking
                    </PrimaryButton>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>

      <CancelBookingDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        bookingName={
          booking ? `${booking.serviceType} — ${booking.carModel}` : ""
        }
        onConfirm={handleCancel}
        isLoading={cancel.isPending || lookup.isPending}
      />
    </SiteShell>
  );
}
