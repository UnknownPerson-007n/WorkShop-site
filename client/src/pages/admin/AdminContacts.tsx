import AdminLayout from "@/pages/admin/AdminLayout";
import {
  useContacts,
  useSetContactHandled,
  useDeleteContact,
} from "@/hooks/use-contact";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  Mail,
  PhoneCall,
  Calendar,
  MessageSquare,
  CheckCircle2,
  CircleDashed,
  Trash2,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

function coerceDate(v: any) {
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

function toCsv(rows: any[]): string {
  const headers = ["id", "name", "email", "phone", "message", "handled", "createdAt"];
  const escape = (val: any) => {
    const s = val == null ? "" : String(val);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => (h === "handled" ? (r.handled ? "yes" : "no") : r[h]))
        .map(escape)
        .join(","),
    ),
  ].join("\n");
}

export default function AdminContacts() {
  const { toast } = useToast();
  const { data, isLoading, error } = useContacts();
  const setHandled = useSetContactHandled();
  const deleteContact = useDeleteContact();

  const [search, setSearch] = useState("");
  const [showHandled, setShowHandled] = useState<"all" | "open" | "handled">("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const list = (data ?? []).map((c: any) => ({
      ...c,
      createdAtDate: coerceDate(c.createdAt),
    }));
    const s = search.trim().toLowerCase();
    return list
      .filter((c) => {
        if (showHandled === "open" && c.handled) return false;
        if (showHandled === "handled" && !c.handled) return false;
        if (!s) return true;
        return (
          c.name.toLowerCase().includes(s) ||
          c.email.toLowerCase().includes(s) ||
          c.phone.toLowerCase().includes(s) ||
          c.message.toLowerCase().includes(s) ||
          c.id.toLowerCase().includes(s)
        );
      })
      .sort(
        (a, b) => (b.createdAtDate?.getTime() ?? 0) - (a.createdAtDate?.getTime() ?? 0),
      );
  }, [data, search, showHandled]);

  const openCount = (data ?? []).filter((c: any) => !c.handled).length;

  const exportCsv = () => {
    const csv = toCsv(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleHandled = async (id: string, handled: boolean) => {
    try {
      await setHandled.mutateAsync({ id, handled });
      toast({ title: handled ? "Marked as handled" : "Marked as open" });
    } catch (e: any) {
      toast({
        title: "Update failed",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteContact.mutateAsync({ id: confirmDeleteId });
      toast({ title: "Message deleted" });
    } catch (e: any) {
      toast({
        title: "Delete failed",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteTargetName =
    (data ?? []).find((c: any) => c.id === confirmDeleteId)?.name ?? "";

  return (
    <AdminLayout
      title="Contacts"
      description="Messages from the Contact page. Search by name, phone, email, or message content."
    >
      <Card className="rounded-3xl border-border/70 p-6 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages…"
              className="pl-10"
              data-testid="admin-contacts-search"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-border/70 bg-background/70 p-1">
              {(["all", "open", "handled"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setShowHandled(f)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all",
                    showHandled === f
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  data-testid={`admin-contacts-filter-${f}`}
                >
                  {f === "open" ? `Open (${openCount})` : f}
                </button>
              ))}
            </div>

            <PrimaryButton
              variant="outline"
              onClick={exportCsv}
              disabled={rows.length === 0}
              data-testid="admin-contacts-export"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </PrimaryButton>
          </div>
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
              {rows.map((c: any) => (
                <div
                  key={c.id}
                  className={cn(
                    "rounded-2xl border border-border/70 bg-background/70 p-5 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft hover:border-border",
                    !c.handled && "border-l-4 border-l-primary/60",
                  )}
                  data-testid={`contact-row-${c.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-lg font-bold">
                        {!c.handled ? (
                          <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                        ) : null}
                        {c.name}
                      </div>
                      <div className="mt-1 text-xs font-mono text-muted-foreground">ID: {c.id}</div>
                    </div>
                    <div className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
                      {c.createdAtDate ? c.createdAtDate.toLocaleString() : String(c.createdAt)}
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

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleHandled(c.id, !c.handled)}
                      disabled={setHandled.isPending}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 ring-focus hover:-translate-y-0.5",
                        c.handled
                          ? "border-green-600/20 bg-green-500/10 text-green-700 hover:bg-green-500/15"
                          : "border-border/70 bg-background/70 text-foreground/80 hover:bg-muted/50",
                      )}
                      data-testid={`contact-toggle-handled-${c.id}`}
                    >
                      {c.handled ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Handled
                        </>
                      ) : (
                        <>
                          <CircleDashed className="h-3.5 w-3.5" />
                          Mark handled
                        </>
                      )}
                    </button>

                    <a href={`tel:${c.phone}`}>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-xs font-semibold text-foreground/80 transition-all duration-200 ring-focus hover:-translate-y-0.5 hover:bg-muted/50"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        Call
                      </button>
                    </a>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(c.id)}
                      disabled={deleteContact.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-all duration-200 ring-focus hover:-translate-y-0.5 hover:bg-red-100"
                      data-testid={`contact-delete-${c.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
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

      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
        title="Delete this message?"
        description={
          deleteTargetName
            ? `This will permanently delete the message from ${deleteTargetName}. This cannot be undone.`
            : "This will permanently delete the message."
        }
        confirmLabel="Delete message"
        cancelLabel="Keep it"
        onConfirm={handleDelete}
        isLoading={deleteContact.isPending}
      />
    </AdminLayout>
  );
}
