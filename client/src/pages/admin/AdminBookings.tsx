import AdminLayout from "@/pages/admin/AdminLayout";
import {
  useBookings,
  useUpdateBookingStatus,
  useCancelBooking,
} from "@/hooks/use-bookings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PrimaryButton } from "@/components/PrimaryButton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CancelBookingDialog } from "@/components/CancelBookingDialog";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Clock,
  PlayCircle,
  XCircle,
  Search,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8;

type Status =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string; Icon: any }> = {
    pending: {
      label: "Pending",
      className: "bg-muted text-foreground border-border/70",
      Icon: CircleDashed,
    },
    confirmed: {
      label: "Confirmed",
      className: "bg-primary/10 text-primary border-primary/20",
      Icon: Clock,
    },
    in_progress: {
      label: "In progress",
      className: "bg-foreground/5 text-foreground border-border/70",
      Icon: PlayCircle,
    },
    completed: {
      label: "Completed",
      className: "bg-green-500/10 text-green-700 border-green-600/20",
      Icon: CheckCircle2,
    },
    cancelled: {
      label: "Cancelled",
      className: "bg-destructive/10 text-destructive border-destructive/20",
      Icon: XCircle,
    },
  };

  const item = map[status] ?? {
    label: status,
    className: "bg-muted text-foreground border-border/70",
    Icon: AlertTriangle,
  };
  const Icon = item.Icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        item.className,
      )}
      data-testid={`booking-status-${status}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {item.label}
    </span>
  );
}

function coerceDate(v: any) {
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export default function AdminBookings() {
  const { toast } = useToast();
  const { data, isLoading, error } = useBookings();
  const update = useUpdateBookingStatus();
  const cancel = useCancelBooking();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [sort, setSort] = useState<"createdDesc" | "bookingAsc">("createdDesc");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );

  const rows = useMemo(() => {
    const list = (data ?? []).map((b) => ({
      ...b,
      createdAtDate: coerceDate((b as any).createdAt),
      bookingDateDate: coerceDate((b as any).bookingDate),
    }));

    const filtered = list.filter((b) => {
      const s = search.trim().toLowerCase();
      const matchesSearch =
        !s ||
        b.name.toLowerCase().includes(s) ||
        b.email.toLowerCase().includes(s) ||
        b.phone.toLowerCase().includes(s) ||
        b.carModel.toLowerCase().includes(s) ||
        b.serviceType.toLowerCase().includes(s) ||
        b.id.toLowerCase().includes(s);

      const matchesStatus =
        status === "all" ? true : String(b.status) === status;
      return matchesSearch && matchesStatus;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sort === "bookingAsc") {
        const ad = a.bookingDateDate?.getTime() ?? 0;
        const bd = b.bookingDateDate?.getTime() ?? 0;
        return ad - bd;
      }
      const ac = a.createdAtDate?.getTime() ?? 0;
      const bc = b.createdAtDate?.getTime() ?? 0;
      return bc - ac;
    });

    return sorted;
  }, [data, search, status, sort]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const [pageRaw, setPage] = useState(1);
  useEffect(() => {
    setPage(1);
  }, [search, status, sort]);
  const page = Math.min(pageRaw, totalPages);
  const pagedRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const setBookingStatus = async (id: string, next: Status) => {
    try {
      await update.mutateAsync({ id, input: { status: next } });
      toast({
        title: "Status updated",
        description: `Booking moved to "${next}".`,
      });
    } catch (e: any) {
      toast({
        title: "Update failed",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancelBooking = async (reason?: string) => {
    if (!selectedBookingId) return;
    try {
      await cancel.mutateAsync({ id: selectedBookingId, reason });
      toast({
        title: "Booking cancelled",
        description: "Cancellation email has been sent to the customer.",
      });
    } catch (e: any) {
      toast({
        title: "Cancellation failed",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  const selectedBooking = rows.find((b) => b.id === selectedBookingId);

  return (
    <AdminLayout
      title="Bookings"
      description="Review and update booking statuses. Use search and filters to find bookings quickly."
    >
      <Card className="rounded-3xl border-border/70 p-6 shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone, car model, service…"
              className="pl-10"
              data-testid="admin-bookings-search"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={status} onValueChange={(v) => setStatus(v as any)}>
              <SelectTrigger
                className="w-full sm:w-48 ring-focus"
                data-testid="admin-bookings-status-filter"
              >
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="in_progress">In progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={(v) => setSort(v as any)}>
              <SelectTrigger
                className="w-full sm:w-52 ring-focus"
                data-testid="admin-bookings-sort"
              >
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdDesc">Newest created</SelectItem>
                <SelectItem value="bookingAsc">
                  Earliest booking time
                </SelectItem>
              </SelectContent>
            </Select>

            <PrimaryButton
              variant="outline"
              onClick={() => {
                setSearch("");
                setStatus("all");
                setSort("createdDesc");
              }}
              data-testid="admin-bookings-clear"
            >
              Clear
            </PrimaryButton>
          </div>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              data-testid="admin-bookings-loading"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-2xl border border-border/70 bg-muted/40"
                />
              ))}
            </div>
          ) : error ? (
            <div
              className="rounded-2xl border border-destructive/20 bg-destructive/10 p-5 text-sm text-destructive"
              data-testid="admin-bookings-error"
            >
              Failed to load bookings:{" "}
              {(error as any)?.message ?? "Unknown error"}
            </div>
          ) : rows.length === 0 ? (
            <div
              className="rounded-2xl border border-border/70 bg-muted/30 p-8 text-center"
              data-testid="admin-bookings-empty"
            >
              <div className="text-lg font-bold">No bookings found</div>
              <div className="mt-2 text-sm text-muted-foreground">
                Try adjusting filters or search terms.
              </div>
            </div>
          ) : (
            <div
              className="grid gap-4 lg:grid-cols-2"
              data-testid="admin-bookings-list"
            >
              {pagedRows.map((b) => (
                <div
                  key={b.id}
                  className="group relative overflow-hidden rounded-2xl border border-border/70 bg-background/70 p-5 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft hover:border-border"
                  data-testid={`booking-row-${b.id}`}
                >
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-70" />
                  <div className="relative">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold">{b.name}</div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {b.carModel} •{" "}
                          <span className="font-semibold text-foreground/80">
                            {b.serviceType}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={String(b.status)} />
                    </div>

                    <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center justify-between gap-4">
                        <span>Email</span>
                        <span className="font-semibold text-foreground/85">
                          {b.email}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Phone</span>
                        <span className="font-semibold text-foreground/85">
                          {b.phone}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-2">
                          <CalendarClock className="h-4 w-4 text-primary" />
                          Booking time
                        </span>
                        <span className="font-semibold text-foreground/85">
                          {b.bookingDateDate
                            ? b.bookingDateDate.toLocaleString()
                            : String((b as any).bookingDate)}
                        </span>
                      </div>
                    </div>

                    {b.notes ? (
                      <div className="mt-4 rounded-2xl border border-border/70 bg-muted/30 p-4">
                        <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                          Notes
                        </div>
                        <div className="mt-1 text-sm text-foreground/85">
                          {b.notes}
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-5 flex flex-wrap gap-2">
                      {(
                        [
                          "pending",
                          "confirmed",
                          "in_progress",
                          "completed",
                          "cancelled",
                        ] as Status[]
                      ).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setBookingStatus(b.id, s)}
                          className={cn(
                            "rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 ring-focus",
                            "border-border/70 bg-background/70 text-foreground/80 hover:bg-muted/50 hover:text-foreground hover:-translate-y-0.5",
                          )}
                          disabled={update.isPending}
                          data-testid={`set-status-${b.id}-${s}`}
                        >
                          Set {s.replace("_", " ")}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBookingId(b.id);
                          setCancelDialogOpen(true);
                        }}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 ring-focus",
                          "border-border/70 bg-red-50 text-red-700 hover:bg-red-100 hover:-translate-y-0.5",
                          "inline-flex items-center gap-1",
                        )}
                        disabled={cancel.isPending || b.status === "cancelled"}
                        data-testid={`cancel-booking-${b.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </div>

                    <div className="mt-3 text-[11px] text-muted-foreground">
                      Created:{" "}
                      <span className="font-semibold text-foreground/70">
                        {b.createdAtDate
                          ? b.createdAtDate.toLocaleString()
                          : String((b as any).createdAt)}
                      </span>
                      <span className="mx-2">•</span>
                      ID: <span className="font-mono">{b.id}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
          <div data-testid="admin-bookings-count">{rows.length} result(s)</div>

          {totalPages > 1 ? (
            <div className="flex items-center gap-2">
              <PrimaryButton
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-2"
                data-testid="admin-bookings-prev"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </PrimaryButton>
              <span className="font-semibold">
                Page {page} of {totalPages}
              </span>
              <PrimaryButton
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-2"
                data-testid="admin-bookings-next"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </PrimaryButton>
            </div>
          ) : null}
        </div>
      </Card>

      <CancelBookingDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        bookingName={selectedBooking?.name ?? ""}
        onConfirm={handleCancelBooking}
        isLoading={cancel.isPending}
      />
    </AdminLayout>
  );
}
