import AdminLayout from "@/pages/admin/AdminLayout";
import { useContacts } from "@/hooks/use-contact";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMemo, useState } from "react";
import { Search, Mail, PhoneCall, Calendar, MessageSquare } from "lucide-react";

function coerceDate(v: any) {
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export default function AdminContacts() {
  const { data, isLoading, error } = useContacts();
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const list = (data ?? []).map((c) => ({ ...c, createdAtDate: coerceDate((c as any).createdAt) }));
    const s = search.trim().toLowerCase();
    const filtered = list.filter((c) => {
      if (!s) return true;
      return (
        c.name.toLowerCase().includes(s) ||
        c.email.toLowerCase().includes(s) ||
        c.phone.toLowerCase().includes(s) ||
        c.message.toLowerCase().includes(s) ||
        c.id.toLowerCase().includes(s)
      );
    });
    return filtered.sort((a, b) => (b.createdAtDate?.getTime() ?? 0) - (a.createdAtDate?.getTime() ?? 0));
  }, [data, search]);

  return (
    <AdminLayout
      title="Contacts"
      description="Messages from the Contact page. Search by name, phone, email, or message content."
    >
      <Card className="rounded-3xl border-border/70 p-6 shadow-soft">
        <div className="relative w-full md:max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages…"
            className="pl-10"
            data-testid="admin-contacts-search"
          />
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="admin-contacts-loading">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-44 animate-pulse rounded-2xl border border-border/70 bg-muted/40" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-5 text-sm text-destructive" data-testid="admin-contacts-error">
              Failed to load contacts: {(error as any)?.message ?? "Unknown error"}
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-2xl border border-border/70 bg-muted/30 p-8 text-center" data-testid="admin-contacts-empty">
              <div className="text-lg font-bold">No messages found</div>
              <div className="mt-2 text-sm text-muted-foreground">Try a different search term.</div>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2" data-testid="admin-contacts-list">
              {rows.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-border/70 bg-background/70 p-5 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft hover:border-border"
                  data-testid={`contact-row-${c.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-lg font-bold">{c.name}</div>
                      <div className="mt-1 text-xs text-muted-foreground font-mono">ID: {c.id}</div>
                    </div>
                    <div className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
                      {c.createdAtDate ? c.createdAtDate.toLocaleString() : String((c as any).createdAt)}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2">
                        <Mail className="h-4 w-4 text-primary" />
                        Email
                      </span>
                      <span className="font-semibold text-foreground/85">{c.email}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2">
                        <PhoneCall className="h-4 w-4 text-primary" />
                        Phone
                      </span>
                      <span className="font-semibold text-foreground/85">{c.phone}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        Received
                      </span>
                      <span className="font-semibold text-foreground/85">
                        {c.createdAtDate ? c.createdAtDate.toDateString() : "—"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-border/70 bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      Message
                    </div>
                    <div className="mt-2 text-sm leading-relaxed text-foreground/85 whitespace-pre-wrap">{c.message}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 text-xs text-muted-foreground" data-testid="admin-contacts-count">
          {rows.length} result(s)
        </div>
      </Card>
    </AdminLayout>
  );
}
