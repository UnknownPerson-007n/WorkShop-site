import AdminLayout from "@/pages/admin/AdminLayout";
import { useAdminStats, useBookings } from "@/hooks/use-bookings";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  CalendarClock,
  CalendarDays,
  CircleDashed,
  Inbox,
  TrendingUp,
  Wrench,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

function coerceDate(v: any) {
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export default function AdminDashboard() {
  const stats = useAdminStats();
  const bookings = useBookings();

  const data = stats.data;
  const maxServiceCount = Math.max(
    1,
    ...(data?.popularServices ?? []).map((s) => s.count),
  );

  return (
    <AdminLayout
      title="Dashboard"
      description="Today's workshop activity at a glance—bookings, workload, and enquiries."
    >
      {stats.error ? (
        <div
          className="rounded-2xl border border-destructive/20 bg-destructive/10 p-5 text-sm text-destructive"
          data-testid="admin-dashboard-error"
        >
          <AlertCircle className="mr-2 inline h-4 w-4" />
          {(stats.error as Error).message ?? "Failed to load dashboard"}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Bookings today",
            value: data?.todayBookings ?? 0,
            Icon: CalendarDays,
            hint: "Scheduled for today",
          },
          {
            label: "Next 7 days",
            value: data?.upcoming7Days ?? 0,
            Icon: CalendarClock,
            hint: "Upcoming appointments",
          },
          {
            label: "Pending bookings",
            value: data?.totals.pending ?? 0,
            Icon: CircleDashed,
            hint: "Waiting for confirmation",
          },
          {
            label: "New messages",
            value: data?.pendingContacts ?? 0,
            Icon: Inbox,
            hint: "Unhandled contact enquiries",
          },
        ].map((c) => (
          <Card
            key={c.label}
            className="rounded-3xl border-border/70 p-6 shadow-sm shadow-black/5"
            data-testid={`dashboard-stat-${c.label}`}
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground">
                {c.label}
              </div>
              <c.Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-4xl font-bold">
              {stats.isLoading ? (
                <span className="inline-block h-9 w-14 animate-pulse rounded-lg bg-muted/60" />
              ) : (
                c.value
              )}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{c.hint}</div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="rounded-3xl border-border/70 p-6 shadow-sm shadow-black/5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <TrendingUp className="h-4 w-4 text-primary" />
                Bookings created — last 14 days
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                New bookings per day
              </p>
            </div>
          </div>
          <div className="mt-5 h-64" data-testid="dashboard-chart-daily">
            {stats.isLoading ? (
              <div className="h-full w-full animate-pulse rounded-2xl bg-muted/40" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.dailyLast14Days ?? []}>
                  <defs>
                    <linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#8884" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => v.slice(5)}
                    fontSize={11}
                    stroke="#888"
                    tickLine={false}
                  />
                  <YAxis allowDecimals={false} fontSize={11} stroke="#888" tickLine={false} width={26} />
                  <Tooltip labelStyle={{ fontWeight: 700 }} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#f97316"
                    strokeWidth={2}
                    fill="url(#dashFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="rounded-3xl border-border/70 p-6 shadow-sm shadow-black/5 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Wrench className="h-4 w-4 text-primary" />
            Most requested services
          </div>
          <div className="mt-5 grid gap-4" data-testid="dashboard-popular-services">
            {stats.isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-8 animate-pulse rounded-xl bg-muted/40" />
              ))
            ) : (data?.popularServices.length ?? 0) === 0 ? (
              <div className="text-sm text-muted-foreground">No bookings yet.</div>
            ) : (
              data!.popularServices.map((s) => (
                <div key={s.serviceType}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-foreground/85">{s.serviceType}</span>
                    <span className="text-muted-foreground">{s.count}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted/60">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${(s.count / maxServiceCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-6 rounded-3xl border-border/70 p-6 shadow-sm shadow-black/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold">Latest bookings</div>
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            data-testid="dashboard-view-all-bookings"
          >
            View all bookings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3" data-testid="dashboard-recent-bookings">
          {bookings.isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-muted/40" />
            ))
          ) : (data?.recentBookings.length ?? 0) === 0 ? (
            <div className="rounded-2xl border border-border/70 bg-muted/30 p-6 text-center text-sm text-muted-foreground">
              No bookings yet—they'll appear here as customers book online.
            </div>
          ) : (
            data!.recentBookings.map((b) => {
              const when = coerceDate(b.bookingDate);
              return (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/70 p-4"
                  data-testid={`dashboard-recent-${b.id}`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">
                      {b.name} • <span className="font-semibold text-foreground/75">{b.carModel}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                      {b.serviceType} •{" "}
                      {when ? when.toLocaleString("en-IN") : String(b.bookingDate)}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="shrink-0 rounded-full capitalize"
                  >
                    {b.status.replace("_", " ")}
                  </Badge>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </AdminLayout>
  );
}
